/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/play',
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  experimental: {
    optimizePackageImports: ['@base-ui/react', 'radix-ui', 'lucide-react'],
  },
};

export default nextConfig;
