/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  webpack: (config) => {
    // Prevent including native sharp in client bundles (transformers optional dep may reference it)
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      sharp: false,
      canvas: false,
      fs: false,
      path: false,
    }
    return config
  },
}

export default nextConfig
