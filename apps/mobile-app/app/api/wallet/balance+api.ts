import { parsePublicWallet } from "@hashpass/wallet/manifest";
import { getSupabaseServerForRequest } from "../../../lib/supabase-server";
import {
  resolveNotificationIdentity,
  isResolveIdentityError,
} from "../../../lib/server/resolve-notification-identity";

const PROVIDER_TIMEOUT_MS = 4_500;
const reply = (body: unknown, status = 200) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const failure = (error: string, status: number) => reply({ error }, status);

const providersFor = (network: "mainnet" | "testnet") =>
  network === "testnet"
    ? {
        // The legacy rpc.sepolia.org endpoint remains a server-side fallback. Its
        // missing CORS header blocks browsers but does not block server requests.
        ethereum: [
          "https://ethereum-sepolia-rpc.publicnode.com",
          "https://rpc.sepolia.dev",
          "https://rpc.sepolia.org",
        ],
        bitcoin: [
          "https://blockstream.info/testnet/api",
          "https://mempool.space/testnet/api",
        ],
        solana: ["https://api.devnet.solana.com"],
      }
    : {
        ethereum: [
          "https://ethereum-rpc.publicnode.com",
          "https://cloudflare-eth.com",
        ],
        bitcoin: ["https://blockstream.info/api", "https://mempool.space/api"],
        solana: [
          "https://api.mainnet.solana.com",
          "https://solana-rpc.publicnode.com",
        ],
      };

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    const response = await globalThis.fetch(url, {
      ...init,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("balance_provider_http_error");
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

async function withProviderFallback<T>(
  urls: readonly string[],
  read: (url: string) => Promise<T>,
): Promise<T> {
  for (const url of urls) {
    try {
      return await read(url);
    } catch {
      // Continue to the next fixed provider. Do not log address or provider payloads.
    }
  }
  throw new Error("wallet_balance_providers_unavailable");
}

async function readEthereumBalance(
  urls: readonly string[],
  address: string,
): Promise<number> {
  return withProviderFallback(urls, async (url) => {
    const body = await requestJson<{ result?: unknown; error?: unknown }>(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "eth_getBalance",
        params: [address, "latest"],
      }),
    });
    if (
      body.error ||
      typeof body.result !== "string" ||
      !/^0x[0-9a-f]+$/i.test(body.result)
    ) {
      throw new Error("wallet_ethereum_balance_invalid");
    }
    const balance = Number(BigInt(body.result)) / 1e18;
    if (!Number.isFinite(balance) || balance < 0)
      throw new Error("wallet_ethereum_balance_invalid");
    return balance;
  });
}

async function readBitcoinBalance(
  urls: readonly string[],
  address: string,
): Promise<number> {
  return withProviderFallback(urls, async (url) => {
    const body = await requestJson<{
      chain_stats?: { funded_txo_sum?: unknown; spent_txo_sum?: unknown };
      mempool_stats?: { funded_txo_sum?: unknown; spent_txo_sum?: unknown };
    }>(`${url}/address/${encodeURIComponent(address)}`);
    const confirmed = body.chain_stats;
    const pending = body.mempool_stats;
    const values = [
      confirmed?.funded_txo_sum,
      confirmed?.spent_txo_sum,
      pending?.funded_txo_sum,
      pending?.spent_txo_sum,
    ].map(Number);
    if (values.some((value) => !Number.isFinite(value) || value < 0)) {
      throw new Error("wallet_bitcoin_balance_invalid");
    }
    const [confirmedFunded, confirmedSpent, pendingFunded, pendingSpent] =
      values;
    return (
      Math.max(
        0,
        confirmedFunded + pendingFunded - confirmedSpent - pendingSpent,
      ) / 1e8
    );
  });
}

async function readSolanaBalance(
  urls: readonly string[],
  address: string,
): Promise<number> {
  return withProviderFallback(urls, async (url) => {
    const body = await requestJson<{
      result?: { value?: unknown };
      error?: unknown;
    }>(url, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "getBalance",
        params: [address, { commitment: "confirmed" }],
      }),
    });
    const lamports = Number(body.result?.value);
    if (body.error || !Number.isFinite(lamports) || lamports < 0) {
      throw new Error("wallet_solana_balance_invalid");
    }
    return lamports / 1e9;
  });
}

export async function GET(request: Request): Promise<Response> {
  try {
    const identity = await resolveNotificationIdentity(request);
    if (isResolveIdentityError(identity))
      return failure("wallet_auth_required", identity.status);
    if (!identity.registryUserId)
      return failure("wallet_identity_unavailable", 403);

    const { data, error } = await getSupabaseServerForRequest(request)
      .from("user_wallet")
      .select("state,network,ethereum_address,bitcoin_address,solana_address")
      .eq("user_id", identity.registryUserId)
      .maybeSingle();
    if (error) {
      console.warn("[wallet/balance] wallet lookup failed");
      return failure("wallet_balance_unavailable", 503);
    }
    if (!data) return failure("wallet_not_enrolled", 409);
    if (
      data.state !== "registered" ||
      (data.network !== "mainnet" && data.network !== "testnet")
    ) {
      return failure("wallet_not_ready", 409);
    }

    let wallet;
    try {
      wallet = parsePublicWallet({
        version: 1,
        accountIndex: 0,
        network: data.network,
        ethereum: { path: "m/44'/60'/0'/0/0", address: data.ethereum_address },
        bitcoin: {
          path: `m/84'/${data.network === "mainnet" ? 0 : 1}'/0'/0/0`,
          address: data.bitcoin_address,
        },
        solana: { path: "m/44'/501'/0'/0'", address: data.solana_address },
      });
    } catch {
      return failure("wallet_balance_unavailable", 503);
    }

    const providers = providersFor(wallet.network);
    const names = ["ethereum", "bitcoin", "solana"] as const;
    const results = await Promise.allSettled([
      readEthereumBalance(providers.ethereum, wallet.ethereum.address),
      readBitcoinBalance(providers.bitcoin, wallet.bitcoin.address),
      readSolanaBalance(providers.solana, wallet.solana.address),
    ]);
    const unavailableAssets = names.filter(
      (_, index) => results[index].status === "rejected",
    );
    if (unavailableAssets.length > 0) {
      console.warn(
        "[wallet/balance] balance providers unavailable for:",
        unavailableAssets.join(", "),
      );
      return reply(
        { error: "wallet_balance_unavailable", unavailableAssets },
        503,
      );
    }

    const [ethereum, bitcoin, solana] = results.map((result) =>
      result.status === "fulfilled" ? result.value : null,
    );
    if (ethereum === null || bitcoin === null || solana === null)
      return failure("wallet_balance_unavailable", 503);
    return reply({
      network: wallet.network,
      balances: { ethereum, bitcoin, solana },
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.warn(
      "[wallet/balance] request failed:",
      String((error as Error)?.message ?? "").slice(0, 100),
    );
    return failure("wallet_balance_unavailable", 503);
  }
}
