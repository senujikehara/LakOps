/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'dvfaohccxhymslfdbqle.supabase.co',
      },
    ],
  },
}

module.exports = nextConfig
