#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPT_DIR, '../../..');
const ROOT_ENV_PATH = path.join(ROOT_DIR, '.env');
const PROPAGATE_SCRIPT_PATH = path.join(SCRIPT_DIR, 'propagate-env.js');
const DEV_ALL_SCRIPT_PATH = path.join(SCRIPT_DIR, 'dev-all.sh');
const POLL_INTERVAL_MS = 500;
const CHANGE_DEBOUNCE_MS = 300;
const GRACEFUL_STOP_TIMEOUT_MS = 60_000;
const TERMINATE_TIMEOUT_MS = 10_000;
const forwardedArgs = process.argv.slice(2).filter((arg) => arg !== '--');

let appliedEnvHash = null;
let observedEnvHash = null;
let failedEnvHash = null;
let pendingRestart = false;
let shutdownSignal = null;
let currentSession = null;
let debounceTimer = null;
let pollInProgress = false;
let eventVersion = 0;
const eventWaiters = new Set();

function log(message) {
  console.log(`[dev:all] ${message}`);
}

async function readEnvHash() {
  try {
    const contents = await readFile(ROOT_ENV_PATH);
    const parsed = dotenv.parse(contents);
    const normalized = Object.fromEntries(
      Object.entries(parsed).sort(([left], [right]) => left.localeCompare(right)),
    );
    return createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
  } catch (error) {
    if (error?.code === 'ENOENT') return null;
    throw error;
  }
}

function wakeWaiters() {
  eventVersion += 1;
  for (const resolve of eventWaiters) resolve();
  eventWaiters.clear();
}

function waitForEvent(version) {
  if (eventVersion !== version) return Promise.resolve();
  return new Promise((resolve) => eventWaiters.add(resolve));
}

function signalSession(session, signal) {
  if (!session || session.exited) return;

  try {
    if (process.platform !== 'win32' && session.child.pid) {
      process.kill(-session.child.pid, signal);
    } else {
      session.child.kill(signal);
    }
  } catch (error) {
    if (error?.code !== 'ESRCH') throw error;
  }
}

function requestShutdown(signal) {
  if (shutdownSignal) {
    signalSession(currentSession, 'SIGTERM');
    return;
  }

  shutdownSignal = signal;
  wakeWaiters();
}

function runPropagation() {
  const result = spawnSync(process.execPath, [PROPAGATE_SCRIPT_PATH, 'local'], {
    cwd: ROOT_DIR,
    env: process.env,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(`[dev:all] Could not run local env propagation: ${result.error.message}`);
    return { ok: false, status: 1 };
  }

  if (result.status !== 0) {
    return { ok: false, status: result.status ?? 1 };
  }

  return { ok: true, status: 0 };
}

async function propagateLatestEnv() {
  while (!shutdownSignal) {
    const beforeHash = await readEnvHash();
    const result = runPropagation();
    const afterHash = await readEnvHash();
    if (beforeHash !== afterHash) continue;
    if (!result.ok) return { ...result, envHash: afterHash };

    appliedEnvHash = afterHash;
    observedEnvHash = afterHash;
    failedEnvHash = null;
    pendingRestart = false;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = null;
    return { ok: true, status: 0, envHash: afterHash };
  }

  return { ok: false, status: 130 };
}

function requestEnvRestartIfChanged(hash) {
  if (hash === observedEnvHash) return;

  observedEnvHash = hash;
  if (debounceTimer) clearTimeout(debounceTimer);

  debounceTimer = setTimeout(async () => {
    debounceTimer = null;
    try {
      const stableHash = await readEnvHash();
      observedEnvHash = stableHash;
      if (stableHash !== appliedEnvHash && stableHash !== failedEnvHash) {
        pendingRestart = true;
        wakeWaiters();
      }
    } catch (error) {
      console.error(`[dev:all] Could not inspect root .env: ${error.message}`);
    }
  }, CHANGE_DEBOUNCE_MS);
}

async function pollRootEnv() {
  if (pollInProgress || shutdownSignal) return;
  pollInProgress = true;

  try {
    requestEnvRestartIfChanged(await readEnvHash());
  } catch (error) {
    console.error(`[dev:all] Could not inspect root .env: ${error.message}`);
  } finally {
    pollInProgress = false;
  }
}

function startDevAll() {
  const child = spawn('bash', [DEV_ALL_SCRIPT_PATH, ...forwardedArgs], {
    cwd: ROOT_DIR,
    env: process.env,
    stdio: 'inherit',
    detached: process.platform !== 'win32',
  });

  const session = { child, exited: false, stopPromise: null };
  session.done = new Promise((resolve) => {
    child.once('error', (error) => {
      session.exited = true;
      resolve({ error, code: 1, signal: null });
    });
    child.once('exit', (code, signal) => {
      session.exited = true;
      resolve({ code, signal, error: null });
    });
  });

  return session;
}

function waitForExitOrTimeout(done, timeoutMs) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), timeoutMs);
    done.then((result) => {
      clearTimeout(timer);
      resolve(result);
    });
  });
}

async function stopDevAll(session) {
  if (session.stopPromise) return session.stopPromise;

  session.stopPromise = (async () => {
    signalSession(session, 'SIGINT');
    let result = await waitForExitOrTimeout(session.done, GRACEFUL_STOP_TIMEOUT_MS);

    if (!result) {
      log('Graceful shutdown is taking longer than expected; sending SIGTERM.');
      signalSession(session, 'SIGTERM');
      result = await waitForExitOrTimeout(session.done, TERMINATE_TIMEOUT_MS);
    }

    if (!result) {
      log('The dev stack did not stop; sending SIGKILL.');
      signalSession(session, 'SIGKILL');
      result = await session.done;
    }

    return result;
  })();

  return session.stopPromise;
}

function exitCodeFor(result) {
  if (result.error) {
    console.error(`[dev:all] Could not start the dev stack: ${result.error.message}`);
    return 1;
  }

  if (typeof result.code === 'number') return result.code;
  if (result.signal === 'SIGINT') return 130;
  if (result.signal === 'SIGTERM') return 143;
  return 1;
}

async function main() {
  const initialPropagation = await propagateLatestEnv();
  if (!initialPropagation.ok) return initialPropagation.status;

  const pollTimer = setInterval(pollRootEnv, POLL_INTERVAL_MS);
  log('Watching the root .env file for changes.');

  try {
    while (!shutdownSignal) {
      const currentHash = await readEnvHash();
      if (currentHash !== appliedEnvHash && currentHash !== failedEnvHash) {
        pendingRestart = true;
      }

      if (pendingRestart) {
        const previousHash = appliedEnvHash;
        const propagation = await propagateLatestEnv();
        if (!propagation.ok) {
          failedEnvHash = propagation.envHash;
          observedEnvHash = failedEnvHash;
          pendingRestart = false;
          console.error('[dev:all] Env propagation failed. The running stack is unchanged; edit .env and save again to retry.');
          continue;
        }

        if (previousHash !== appliedEnvHash) {
          log('Root .env changed; restarting the dev stack with the propagated environment.');
          if (currentSession) {
            await stopDevAll(currentSession);
            currentSession = null;
          }
          continue;
        }
      }

      const session = currentSession ?? startDevAll();
      currentSession = session;

      while (!shutdownSignal && currentSession === session) {
        if (pendingRestart) break;

        const version = eventVersion;
        const event = await Promise.race([
          session.done.then((result) => ({ type: 'exit', result })),
          waitForEvent(version).then(() => ({ type: 'wake' })),
        ]);

        if (event.type === 'exit') {
          currentSession = null;
          if (pendingRestart) break;
          return exitCodeFor(event.result);
        }
      }

      if (shutdownSignal && currentSession === session) {
        const result = await stopDevAll(session);
        currentSession = null;
        return shutdownSignal === 'SIGINT' ? 0 : exitCodeFor(result);
      }
    }

    return shutdownSignal === 'SIGINT' ? 0 : 143;
  } finally {
    clearInterval(pollTimer);
    if (debounceTimer) clearTimeout(debounceTimer);
    if (currentSession) {
      await stopDevAll(currentSession);
      currentSession = null;
    }
  }
}

process.on('SIGINT', () => requestShutdown('SIGINT'));
process.on('SIGTERM', () => requestShutdown('SIGTERM'));

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch(async (error) => {
    console.error(`[dev:all] ${error.message}`);
    if (currentSession) await stopDevAll(currentSession);
    process.exitCode = 1;
  });
