import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');

    return {
        plugins: [react()],
        server: {
            port: env.VITE_PORT || 5173,
            host: true,
            strictPort: true,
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
    };
});
