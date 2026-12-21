// `output: 'export'` makes `next dev` answer any slug missing from
// generateStaticParams() (e.g. /pt/) with a 500 instead of honoring
// `dynamicParams = false`. The exported site simply 404s there, so export only
// applies to `next build`, which is what produces the deployed site.
const isDevServer = process.env.NODE_ENV === 'development';

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isDevServer ? {} : { output: 'export' }),
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
  allowedDevOrigins: ['127.0.0.1'],
  transpilePackages: ['@hashpass/ui', '@hashpass/utils', '@hashpass/types', '@hashpass/i18n', '@hashpass/config'],
  webpack(config) {
    config.resolve.alias = {
      ...config.resolve.alias,
      'react-native$': 'react-native-web',
    };

    return config;
  },
};

export default nextConfig;
