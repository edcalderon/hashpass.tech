import { spawnSync } from "node:child_process";
import { access, mkdtemp, rm, writeFile, chmod } from "node:fs/promises";
import os from "node:os";
import path from "node:path";

function runTailscale(args, timeout) {
  const result = spawnSync("tailscale", args, {
    encoding: "utf8",
    stdio: "ignore",
    timeout,
  });

  if (result.error || result.status !== 0) {
    throw new Error("Tailscale command failed; command output was suppressed.");
  }
}

async function connect() {
  const requestUrl = process.env.ACTIONS_ID_TOKEN_REQUEST_URL;
  const requestToken = process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN;
  const audience = process.env.TAILSCALE_OIDC_AUDIENCE;
  const clientId = process.env.TAILSCALE_OAUTH_CLIENT_ID;
  const tag = process.env.TAILSCALE_AUTH_TAG;
  const runId = process.env.GITHUB_RUN_ID;
  const runAttempt = process.env.GITHUB_RUN_ATTEMPT;

  if (
    !requestUrl ||
    !requestToken ||
    !audience ||
    !clientId ||
    !/^tag:[a-z0-9-]+$/.test(tag ?? "") ||
    !/^\d+$/.test(runId ?? "") ||
    !/^\d+$/.test(runAttempt ?? "")
  ) {
    throw new Error("Required GitHub OIDC or Tailscale settings are missing.");
  }

  const idTokenUrl = new URL(requestUrl);
  idTokenUrl.searchParams.set("audience", audience);
  const response = await fetch(idTokenUrl, {
    headers: { authorization: `Bearer ${requestToken}` },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error("GitHub did not issue the Tailscale OIDC token.");
  }

  const body = await response.json();
  if (typeof body.value !== "string" || body.value.length < 100) {
    throw new Error("GitHub returned an invalid Tailscale OIDC token.");
  }

  const tokenDirectory = await mkdtemp(
    path.join(process.env.RUNNER_TEMP || os.tmpdir(), "hashpass-tailscale-"),
  );
  const tokenPath = path.join(tokenDirectory, "id-token");
  const connectionMarker = path.join(
    process.env.RUNNER_TEMP || os.tmpdir(),
    `hashpass-inference-tailscale-connected-${runId}-${runAttempt}`,
  );

  try {
    await chmod(tokenDirectory, 0o700);
    await writeFile(tokenPath, body.value, { flag: "wx", mode: 0o600 });
    const hostname = `hashpass-inference-ci-${runId}-${runAttempt}`;
    const tailscaleClient = `${encodeURIComponent(clientId)}?preauthorized=true&ephemeral=true`;

    runTailscale(
      [
        "up",
        `--advertise-tags=${tag}`,
        `--hostname=${hostname}`,
        "--accept-dns=false",
        `--client-id=${tailscaleClient}`,
        `--id-token=file:${tokenPath}`,
      ],
      120_000,
    );
    await writeFile(connectionMarker, "connected\n", { mode: 0o600 });
    await chmod(connectionMarker, 0o600);
    process.stdout.write("Connected to the private Tailscale network with an ephemeral OIDC identity.\n");
  } finally {
    await rm(tokenDirectory, { recursive: true, force: true });
  }
}

async function logout() {
  const runId = process.env.GITHUB_RUN_ID;
  const runAttempt = process.env.GITHUB_RUN_ATTEMPT;
  if (!/^\d+$/.test(runId ?? "") || !/^\d+$/.test(runAttempt ?? "")) {
    return;
  }
  const connectionMarker = path.join(
    process.env.RUNNER_TEMP || os.tmpdir(),
    `hashpass-inference-tailscale-connected-${runId}-${runAttempt}`,
  );
  try {
    await access(connectionMarker);
  } catch {
    return;
  }
  try {
    runTailscale(["logout"], 30_000);
  } finally {
    await rm(connectionMarker, { force: true });
  }
  process.stdout.write("Disconnected the ephemeral Tailscale identity.\n");
}

try {
  const action = process.argv[2];
  if (action === "connect") {
    await connect();
  } else if (action === "logout") {
    await logout();
  } else {
    throw new Error("Expected action: connect or logout.");
  }
} catch (error) {
  const message = error instanceof Error ? error.message : "Tailscale setup failed.";
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}
