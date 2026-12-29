const sidebars = {
  docsSidebar: [
    'README',
    {
      type: 'category',
      label: 'Developer SDK',
      items: [
        'developers/README',
        'developers/sdk-quickstart',
        'developers/inference-api',
        'developers/qr-sign-in',
        'developers/support',
        'developers/qr-links',
      ],
    },
    {
      type: 'category',
      label: 'Brand and Media',
      items: ['brand/media-kit', 'brand/brand-guidelines'],
    },
    {
      type: 'category',
      label: 'Authentication',
      items: [
        'auth/README',
        'auth/AUTHENTICATION',
        'auth/AUTH_FLOW',
        'auth/SIGN_IN_WITH_APPLE',
        'auth/APPLE_SIGN_IN',
        'auth/AUTH_STRUCTURE',
        'auth/USER_REGISTRY',
        'auth/SECOND_FACTOR_PIN',
      ],
    },
    {
      type: 'category',
      label: 'Deployment',
      items: ['deployment/README'],
    },
    {
      type: 'category',
      label: 'Infrastructure',
      items: [
        'infra/README',
        'infra/CLOUDINARY_CONFIG',
        'infra/INFRA_NAMING_GUIDE',
        'infra/EMAIL_DELIVERABILITY',
        {
          type: 'category',
          label: 'Migration',
          items: ['infra/migrations/aws-account-cutover'],
        },
        'infra/MAKE_S3_BUCKET_PUBLIC',
        'infra/SPEAKER_AVATARS_S3_SETUP',
        {
          type: 'category',
          label: 'API Gateway',
          items: [
            'infra/api-gateway/README',
            'infra/api-gateway/API-GATEWAY-SETUP',
            'infra/api-gateway/API-GATEWAY-DNS-FIX',
            'infra/api-gateway/API-GATEWAY-TROUBLESHOOTING',
          ],
        },
        {
          type: 'category',
          label: 'Environment',
          items: [
            'infra/env/ENVIRONMENT_STRATEGY',
            'infra/env/ENVIRONMENT_VARIABLES',
          ],
        },
        {
          type: 'category',
          label: 'Lambda',
          items: [
            'infra/lambda/README',
            'infra/lambda/LAMBDA-CI-CD-QUICK-START',
            'infra/lambda/LAMBDA-CI-CD-SETUP',
          ],
        },
        {
          type: 'category',
          label: 'Security',
          items: [
            'infra/security/wazuh-integration-guide',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Guides',
      items: [
        'guides/README',
        'guides/install-hashpass',
        'guides/user-onboarding',
        'guides/speaker-onboarding',
      ],
    },
    {
      type: 'category',
      label: 'Authentication',
      items: ['auth/plane-mcp-authorization', 'auth/plane-mcp-stable'],
    },
    {
      type: 'category',
      label: 'Legal',
      items: [
        'legal/terms-of-service',
        'legal/privacy-policy',
        'legal/lks-latam-currency-index',
      ],
    },
    {
      type: 'category',
      label: 'Reference',
      items: [
        'reference/README',
        'reference/doorready-foundation',
        {
          type: 'category',
          label: 'Performance',
          items: ['reference/performance/PERFORMANCE_OPTIMIZATIONS'],
        },
        {
          type: 'category',
          label: 'QR',
          items: ['reference/qr/qr-system'],
        },
        {
          type: 'category',
          label: 'Admin',
          items: [
            'reference/admin/admin-event-control-center',
            'reference/admin/bsl-schema-source-of-truth',
            'reference/admin/bsl-schema-relational-audit',
          ],
        },
        {
          type: 'category',
          label: 'Mobile App',
          items: [
            'reference/mobile-app/native-module-version-pinning',
            'reference/mobile-app/local-android-debugging',
            'reference/mobile-app/drawer-navigation-gotchas',
            'reference/mobile-app/svg-native-image-rendering-gotcha',
            'reference/mobile-app/event-scoped-api-client',
            'reference/mobile-app/event-api-architecture',
            'reference/mobile-app/e2e-meeting-chat',
            'reference/mobile-app/meeting-request-rules',
            'reference/mobile-app/db-user-id-pattern',
            'reference/mobile-app/wallet-onboarding',
            'reference/mobile-app/speaker-statuses',
            'reference/mobile-app/eas-update-ota',
          ],
        },
        {
          type: 'category',
          label: 'Release',
          items: [
            'reference/release/RELEASE_WORKFLOW',
            'reference/release/PLAY_CONSOLE_RELEASE_FLOW',
            'reference/release/versioning-guide',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Storybook',
      items: [
        'storybook/README',
        'storybook/storybook-setup',
        'storybook/storybook-guides',
        'storybook/storybook-deployment',
      ],
    },
  ],
};

export default sidebars;
