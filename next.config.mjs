/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: deploy the /out folder to Vercel, AWS Amplify, S3 + CloudFront or any static host.
  // Remove `output: 'export'` once you add server features (API routes, Supabase server actions).
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // Only used for the hosted preview build; leave PREVIEW_ASSET_PREFIX unset for normal deploys.
  assetPrefix: process.env.PREVIEW_ASSET_PREFIX || undefined,
};
export default nextConfig;
