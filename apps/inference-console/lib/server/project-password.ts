import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const PASSWORD_COST = 16_384;
const PASSWORD_BLOCK_SIZE = 8;
const PASSWORD_PARALLELISM = 1;
const PASSWORD_BYTES = 64;

function deriveProjectPassword(password: string, salt: Buffer, cost: number, blockSize: number, parallelism: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, PASSWORD_BYTES, {
      N: cost,
      r: blockSize,
      p: parallelism,
      maxmem: 64 * 1024 * 1024,
    }, (error, derived) => error ? reject(error) : resolve(derived));
  });
}

export async function hashProjectPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const derived = await deriveProjectPassword(password, salt, PASSWORD_COST, PASSWORD_BLOCK_SIZE, PASSWORD_PARALLELISM);
  return `scrypt$${PASSWORD_COST}$${PASSWORD_BLOCK_SIZE}$${PASSWORD_PARALLELISM}$${salt.toString('base64url')}$${derived.toString('base64url')}`;
}

export async function verifyProjectPassword(password: string, encoded: string): Promise<boolean> {
  const parts = encoded.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;
  const cost = Number(parts[1]);
  const blockSize = Number(parts[2]);
  const parallelism = Number(parts[3]);
  const salt = Buffer.from(parts[4]!, 'base64url');
  const expected = Buffer.from(parts[5]!, 'base64url');
  if (
    cost !== PASSWORD_COST || blockSize !== PASSWORD_BLOCK_SIZE || parallelism !== PASSWORD_PARALLELISM ||
    salt.length !== 16 || expected.length !== PASSWORD_BYTES
  ) return false;
  try {
    const actual = await deriveProjectPassword(password, salt, cost, blockSize, parallelism);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export async function checkUnknownProjectPassword(password: string): Promise<void> {
  const fixedSalt = Buffer.alloc(16, 0x41);
  const result = await deriveProjectPassword(password, fixedSalt, PASSWORD_COST, PASSWORD_BLOCK_SIZE, PASSWORD_PARALLELISM);
  timingSafeEqual(result, Buffer.alloc(PASSWORD_BYTES));
}
