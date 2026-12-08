import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Yonatan Elias — Personal Profile & Portfolio Platform',
    short_name: 'Yonatan Elias',
    description: 'Computational Data Scientist & Full-Stack Systems Engineer Portfolio Platform',
    start_url: '/',
    display: 'standalone',
    background_color: '#0a0c0b',
    theme_color: '#0a0c0b',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
      { src: '/favicon.ico', sizes: '48x48', type: 'image/x-icon' },
    ],
  };
}
