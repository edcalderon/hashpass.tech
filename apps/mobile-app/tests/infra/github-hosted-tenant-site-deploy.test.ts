/// <reference types="jest" />

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const workflow = fs.readFileSync(path.resolve(__dirname, '../../../../.github/workflows/github-hosted-tenant-site-deploy.yml'), 'utf8');
const scripts = [...workflow.matchAll(/node <<'NODE'\n([\s\S]*?)\n\s+NODE/g)]
  .map(match => match[1].replace(/^          /gm, ''));

function run(script: string, env: Record<string, string>) {
  const writes: string[] = [];
  vm.runInNewContext(script, {
    process: { env: { GITHUB_OUTPUT: 'output', GITHUB_ENV: 'env', ...env } },
    require: (name: string) => {
      expect(name).toBe('node:fs');
      return { appendFileSync: (_file: string, value: string) => writes.push(value) };
    },
  });
  return writes.join('');
}

describe('core production site deployment', () => {
  it('builds only production from main and schedules no deploy from develop', () => {
    const production = run(scripts[0], { BRANCH: 'main' });
    const productionMatrix = production.split('\n').find((line) => line.startsWith('matrix='));
    expect(production).toContain('has-targets=true\n');
    expect(JSON.parse(productionMatrix!.slice('matrix='.length)).include).toMatchObject([
      { target: 'production', environment: 'production', artifactPath: 'dist' },
    ]);

    const development = run(scripts[0], { BRANCH: 'develop' });
    const developmentMatrix = development.split('\n').find((line) => line.startsWith('matrix='));
    expect(development).toContain('has-targets=false\n');
    expect(JSON.parse(developmentMatrix!.slice('matrix='.length)).include).toEqual([]);
  });

  it.each(['bsl-production', 'bsl-development', 'cbweek-production', 'development'])
    ('rejects retired or invalid target %s', (target) => {
      expect(() => run(scripts[0], { BRANCH: 'main', TARGET: target })).toThrow('Target does not match');
    });

  it('rejects production dispatch from an unapproved branch', () => {
    expect(() => run(scripts[0], { BRANCH: 'develop', TARGET: 'production' })).toThrow('Target does not match');
  });

  it('validates the core public settings before building', () => {
    expect(workflow).toContain('options: [production]');
    expect(workflow).toContain('PUBLIC_BUILD_ENV: ${{ vars.STATIC_SITE_PUBLIC_BUILD_ENV }}');
    expect(workflow).toContain('node packages/tools/scripts/validate-tenant-public-build-env.mjs "$TARGET"');
    expect(workflow).toContain("profile: ${{ github.ref_name == 'main' && 'core-production' || 'core-development' }}");
    expect(workflow).not.toContain('bsl-production');
    expect(workflow).not.toContain('cbweek-production');
  });

  it('uses credentialless builds and a verified target-scoped AWS deployment', () => {
    const build = workflow.split('\n  build:\n')[1].split('\n  migrate-database:\n')[0];
    const deploy = workflow.split('\n  deploy:\n')[1];

    expect(build).toContain('runs-on: ubuntu-latest');
    expect(build).toContain("if: ${{ needs.targets.outputs.has-targets == 'true' }}");
    expect(build).not.toContain('id-token: write');
    expect(build).not.toContain('configure-aws-credentials');
    expect(deploy).toContain('group: static-site-deploy-${{ matrix.target }}');
    expect(deploy).toContain('EXPECTED_AWS_ACCOUNT_ID: ${{ vars.AWS_TARGET_ACCOUNT_ID }}');
    expect(deploy).toContain('bash packages/tools/scripts/verify-aws-account.sh');
    expect(deploy).toContain('bash packages/tools/scripts/deploy-static-site.sh');
  });
});
