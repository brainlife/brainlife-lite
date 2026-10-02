import { test, expect } from '@playwright/test';
test('NiiVue renders and survives StrictMode, file changes, and unmount', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const bytes = Buffer.alloc(352 + 8 ** 3);
    bytes.writeInt32LE(348, 0);
    [3, 8, 8, 8, 1, 1, 1, 1].forEach((value, index) => bytes.writeInt16LE(value, 40 + index * 2));
    bytes.writeInt16LE(2, 70);
    bytes.writeInt16LE(8, 72);
    for (let i = 0; i < 8; i++) bytes.writeFloatLE(1, 76 + i * 4);
    bytes.writeFloatLE(352, 108);
    bytes.writeFloatLE(1, 112);
    bytes.writeInt16LE(1, 254);
    for (let row = 0; row < 3; row++) bytes.writeFloatLE(1, 280 + row * 20);
    bytes.write('n+1\0', 344);
    for (let i = 352; i < bytes.length; i++) bytes[i] = i % 8;
    await page.route('**/fixture/*.nii', (route) =>
        route.fulfill({ body: bytes, contentType: 'application/octet-stream' })
    );
    await page.route('**/niivue-test', (route) =>
        route.fulfill({
            contentType: 'text/html',
            body: `<div id="root" style="width:900px;height:700px"></div><script type="module">
        import RefreshRuntime from '/@react-refresh';
        RefreshRuntime.injectIntoGlobalHook(window);
        window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => type => type;
        window.__vite_plugin_react_preamble_installed__ = true;
        const React = (await import('/node_modules/.vite/deps/react.js')).default;
        const { createRoot } = (await import('/node_modules/.vite/deps/react-dom_client.js')).default;
        const Viewer = (await import('/src/features/ProjectDataS3/components/NiiVueViewer.tsx')).default;
        const root = createRoot(document.getElementById('root'));
        window.showViewer = name => root.render(React.createElement(React.StrictMode, null,
            React.createElement(Viewer, {fileUrl:'/fixture/'+name, fileName:name, isMask:true})));
        window.hideViewer = () => root.unmount();
        window.showViewer('first.nii');
        <\/script>`,
        })
    );
    await page.goto('/niivue-test');
    await expect(page.locator('canvas')).toBeVisible();
    await expect.poll(() => page.locator('canvas').evaluate((c) => c.width)).toBeGreaterThan(0);
    await expect(page.getByRole('combobox', { name: 'View' })).toHaveValue('3d');
    for (const mode of ['combined', 'slices', '3d']) {
        await page.getByRole('combobox', { name: 'View' }).selectOption(mode);
        await expect(page.locator('canvas')).toBeVisible();
    }
    await page.evaluate(() => window.showViewer('second.nii'));
    await expect(page.locator('canvas')).toBeVisible();
    await expect(page.locator('[role="alert"]')).toHaveCount(0);
    expect(await page.locator('canvas').evaluate((c) => c.getContext('webgl2')?.isContextLost())).toBe(false);
    await page.screenshot({ path: 'test-results/niivue-react.png' });
    await page.evaluate(() => window.hideViewer());
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(errors).toEqual([]);
});
