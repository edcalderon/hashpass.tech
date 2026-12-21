/// <reference types="jest" />

import fs from 'fs';
import path from 'path';

describe('iOS signing bootstrap', () => {
  const workflowPath = path.resolve(__dirname, '../../../../.github/workflows/mobile-ios-signing-bootstrap.yml');
  const releaseWorkflowPath = path.resolve(__dirname, '../../../../.github/workflows/mobile-ios-release.yml');
  const fastfilePath = path.resolve(__dirname, '../../fastlane/Fastfile');
  const appfilePath = path.resolve(__dirname, '../../fastlane/Appfile');
  const appConfigPath = path.resolve(__dirname, '../../app.json');

  it('uses a temporary SSH credential to initialize encrypted Match signing assets', () => {
    const workflow = fs.readFileSync(workflowPath, 'utf8');

    expect(workflow).toContain('MATCH_GIT_SSH_PRIVATE_KEY');
    expect(workflow).toContain('MATCH_READONLY: \'false\'');
    // The signing repo location lives in a secret so it can move without a workflow change.
    expect(workflow).toContain('MATCH_GIT_URL: ${{ secrets.MATCH_GIT_URL }}');
    expect(workflow).toContain('bundle exec fastlane ios bootstrap_signing');
  });

  it('creates signing assets without building or uploading an IPA', () => {
    const fastfile = fs.readFileSync(fastfilePath, 'utf8');
    const bootstrapLane = fastfile.slice(fastfile.indexOf("lane :bootstrap_signing"));

    expect(bootstrapLane).toContain('sync_ios_signing(readonly: false)');
    expect(bootstrapLane).not.toContain('build_ios_ipa');
    expect(bootstrapLane).not.toContain('upload_to_testflight');
  });

  it('uses the App Store Connect bundle identifier consistently for signing and the iOS build', () => {
    const fastfile = fs.readFileSync(fastfilePath, 'utf8');
    const appfile = fs.readFileSync(appfilePath, 'utf8');
    const appConfig = JSON.parse(fs.readFileSync(appConfigPath, 'utf8'));

    expect(fastfile).toContain("APP_STORE_BUNDLE_ID = 'tech.hashpass.app'");
    expect(appfile).toContain("package_name('com.hashpass.tech')");
    expect(appConfig.expo.ios.bundleIdentifier).toBe('tech.hashpass.app');
    expect(appConfig.expo.ios.usesAppleSignIn).toBe(true);
    // Android retains its already-published Google Play identity.
    expect(appConfig.expo.android.package).toBe('com.hashpass.tech');
  });

  it('sets up pnpm before Node enables the pnpm cache on hosted macOS', () => {
    const workflow = fs.readFileSync(releaseWorkflowPath, 'utf8');

    expect(workflow.indexOf('name: Set up pnpm')).toBeLessThan(workflow.indexOf('name: Set up Node'));
    expect(workflow).toContain('cache: pnpm');
  });

  it('retains the signed IPA when a build-only run does not submit to TestFlight', () => {
    const workflow = fs.readFileSync(releaseWorkflowPath, 'utf8');

    expect(workflow).toContain('name: Upload signed IPA artifact');
    expect(workflow).toContain("if: ${{ inputs.submit == false && !inputs.screenshots_only }}");
    expect(workflow).toContain('apps/mobile-app/build/ios/HASHPASS.ipa');
  });
});
