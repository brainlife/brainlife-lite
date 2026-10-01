import { defineConfig } from '@playwright/test';
var stdin_default = defineConfig({
    testDir: './e2e',
    testMatch: 'niivue.spec.mjs',
    workers: 1,
    use: {
        baseURL: 'http://127.0.0.1:5179',
        viewport: { width: 1e3, height: 800 },
        launchOptions: {
            ...(process.env.PW_BROWSER_PATH ? { executablePath: process.env.PW_BROWSER_PATH } : {}),
            args: ['--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
        },
    },
    webServer: {
        command: 'npm run dev -- --host 127.0.0.1 --port 5179',
        url: 'http://127.0.0.1:5179',
        reuseExistingServer: !process.env.CI,
    },
});
export { stdin_default as default };
