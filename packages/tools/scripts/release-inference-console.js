#!/usr/bin/env node

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const APP = path.join(ROOT, 'apps/inference-console');
const PACKAGE_FILE = path.join(APP, 'package.json');
const CHANGELOG_FILE = path.join(APP, 'CHANGELOG.md');
const TAG_PREFIX = 'inference-console-v';
const BUMPS = new Set(['patch', 'minor', 'major']);

function run(args, { dryRun = false, capture = false } = {}) {
  const command = ['git', ...args].join(' ');
  console.log(`$ ${command}`);
  if (dryRun) return '';
  const result = spawnSync('git', args, {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'inherit',
  });
  if (result.status !== 0) {
    throw new Error(`Command failed: ${command}${result.stderr ? `\n${result.stderr.trim()}` : ''}`);
  }
  return capture ? result.stdout.trim() : '';
}

function validateVersioningConfig() {
  const args = ['--dir', 'apps/inference-console', 'exec', 'versioning', 'validate', '--config', 'versioning.config.json'];
  console.log(`$ pnpm ${args.join(' ')}`);
  const result = spawnSync('pnpm', args, { cwd: ROOT, env: process.env, stdio: 'inherit' });
  if (result.status !== 0) throw new Error('Inference Console versioning configuration did not validate.');
}

function parseArgs(args) {
  const options = { bump: 'patch', dryRun: false, publish: true, notes: '' };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (BUMPS.has(arg)) options.bump = arg;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--no-publish') options.publish = false;
    else if (arg === '--notes' && args[index + 1]) options.notes = args[++index];
    else if (arg === '-h' || arg === '--help') options.help = true;
    else throw new Error(`Unknown argument: ${arg}`);
  }
  return options;
}

function bumpVersion(version, kind) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  if (!match) throw new Error(`Invalid stable semantic version: ${version}`);
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (kind === 'major') return `${major + 1}.0.0`;
  if (kind === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log('Usage: pnpm run release:inference-console:{patch|minor|major} [--dry-run] [--no-publish] [--notes "text"]');
    return;
  }

  const branch = run(['branch', '--show-current'], { capture: true });
  if (branch !== 'develop') throw new Error(`Inference Console releases must run from develop (current branch: ${branch || 'detached HEAD'}).`);
  const status = run(['status', '--porcelain'], { capture: true });
  if (status) throw new Error('Working tree must be clean before creating an inference-console release.');

  const pkg = JSON.parse(fs.readFileSync(PACKAGE_FILE, 'utf8'));
  const version = bumpVersion(pkg.version, options.bump);
  const tag = `${TAG_PREFIX}${version}`;
  const existingTag = run(['tag', '--list', tag], { capture: true });
  if (existingTag) throw new Error(`Tag ${tag} already exists; release tags are never moved or reused.`);
  const remoteTag = run(['ls-remote', '--tags', 'origin', `refs/tags/${tag}`], { capture: true });
  if (remoteTag) throw new Error(`Tag ${tag} already exists on origin; release tags are never moved or reused.`);

  console.log(`Inference Console ${options.bump} release: ${pkg.version} -> ${version} (${tag})`);
  if (options.dryRun) return;

  pkg.version = version;
  fs.writeFileSync(PACKAGE_FILE, `${JSON.stringify(pkg, null, 2)}\n`);
  const currentChangelog = fs.readFileSync(CHANGELOG_FILE, 'utf8');
  const notes = options.notes ? options.notes.split(/\r?\n/).map((line) => `- ${line}`).join('\n') : '- Internal inference console release.';
  const entry = `## ${version}\n\n${notes}\n\n`;
  const updated = currentChangelog.replace(/(# Inference Console Changelog\n[\s\S]*?\n)(?=## |$)/, `$1\n${entry}`);
  if (updated === currentChangelog) throw new Error('Could not find the app changelog header.');
  fs.writeFileSync(CHANGELOG_FILE, updated);

  validateVersioningConfig();
  run(['add', 'apps/inference-console/package.json', 'apps/inference-console/CHANGELOG.md']);
  run(['commit', '-m', `chore(inference-console): release v${version}`]);
  run(['tag', '-a', tag, '-m', `HASHPASS Inference Console v${version}`]);
  if (options.publish) {
    run(['push', 'origin', 'develop', tag]);
    run(['push', 'upstream', 'develop', tag]);
  }
}

try {
  main();
} catch (error) {
  console.error(`Inference Console release failed: ${error.message}`);
  process.exitCode = 1;
}
