/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
        plugins: [react()],
        server: {
            port: Number(env.VITE_PORT) || 5173,
            host: true,
            strictPort: true,
            proxy: {
                '/api/bossdb/mongo-data.json': {
                    target: 'https://bossdb-metadata-snapshot.s3.amazonaws.com/mongo-data.json',
                    changeOrigin: true,
                    rewrite: () => '',
                },
                '/api/dandi': {
                    target: 'https://api.dandiarchive.org/api',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/dandi/, ''),
                },
                '/api/warehouse': {
                    target: env.VITE_WAREHOUSE_API_URL || 'https://warehouse.brainlife.io/api',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/warehouse/, ''),
                },
                '/api/auth': {
                    target: env.VITE_AUTH_API_URL || 'https://auth.brainlife.io',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/auth/, ''),
                },
            },
        },
        resolve: {
            alias: {
                '@': '/src',
                '@hooks': '/src/hooks',
                '@components': '/src/components',
                '@features': '/src/features',
                '@models': '/src/models',
                '@assets': '/src/assets',
            },
        },
        test: {
            globals: true,
            include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
            environment: 'jsdom',
            setupFiles: './tests/setup/setupVitest.ts',
        },
    };
});
