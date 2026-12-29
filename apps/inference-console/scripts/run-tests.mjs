import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const testsDirectory = fileURLToPath(new URL('../tests/', import.meta.url));
const testFiles = readdirSync(testsDirectory)
  .filter((file) => file.endsWith('.test.mjs'))
  .sort();

for (const testFile of testFiles) {
  const result = spawnSync(
    process.execPath,
    ['--experimental-strip-types', `${testsDirectory}/${testFile}`],
    { stdio: 'inherit' },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
