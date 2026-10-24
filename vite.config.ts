/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { validationEngineUploadProxy } from './dev/validationEngineProxy';

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
        plugins: [react(), svgr(), validationEngineUploadProxy()],
        define: { 'import.meta.env.VALIDATION_ENGINE_DEV_PROXY': JSON.stringify(command === 'serve') },
        server: {
            port: Number(env.VITE_PORT) || 5173,
            host: true,
            strictPort: true,
            proxy: {
                '/api/bossdb': {
                    target: 'https://bossdb-metadata-snapshot.s3.amazonaws.com',
                    changeOrigin: true,
                    secure: true,
                    rewrite: (path) => path.replace(/^\/api\/bossdb/, ''),
                    configure: (proxy) => {
                        proxy.on('proxyRes', (proxyRes) => {
                            proxyRes.headers['access-control-allow-origin'] = '*';
                            proxyRes.headers['access-control-allow-methods'] = 'GET, OPTIONS';
                            proxyRes.headers['access-control-allow-headers'] = 'Range,Accept,Origin,Referer,User-Agent';
                        });
                    },
                },
                '/api/dandi': {
                    target: 'https://api.dandiarchive.org/api',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/dandi/, ''),
                },
                '/api/warehouse': {
                    target: env.VITE_WAREHOUSE_API_URL || 'https://brainlife.io/api/warehouse',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/warehouse/, ''),
                },
                '/api/auth': {
                    target: env.VITE_AUTH_API_URL || 'https://brainlife.io/api/auth',
                    changeOrigin: true,
                    rewrite: (path) => path.replace(/^\/api\/auth/, ''),
                },
                '/ui/prfview': {
                    target: env.VITE_LEGACY_UI_URL || 'https://brainlife.io',
                    changeOrigin: true,
                    secure: true,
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
