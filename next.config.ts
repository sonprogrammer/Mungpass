import type { NextConfig } from "next";
import withPWA from '@ducanh2912/next-pwa'

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    root: __dirname,
  },
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'bdisihlyybtmbnriugra.supabase.co', 
        port: '',
        pathname: '/storage/v1/object/**', 
      },
    ],
  },

  experimental: {
    // * 서버에서 미리 조회하는 화면은 이동할 때마다 조회를 기다려야 해서, 방금 본 화면은 60초 동안 브라우저가 기억하게 함
    staleTimes: { dynamic: 60 },
  },

  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
      ? { exclude: ['error']}
      : false
  }

};

export default withPWA({
  dest: 'public',
  disable: process.env.NODE_ENV === 'development',
  register: true,
  workboxOptions: {
    skipWaiting: true
  }
})(nextConfig);
