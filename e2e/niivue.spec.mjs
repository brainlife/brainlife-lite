import { test, expect } from '@playwright/test';
for (const isCsd of [false, true]) test(`NiiVue ${isCsd ? 'CSD overlay' : 'volume'} renders and survives StrictMode, file changes, and unmount`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const bytes = Buffer.alloc(352 + 8 ** 3 * (isCsd ? 6 : 1));
    bytes.writeInt32LE(348, 0);
    [isCsd ? 4 : 3, 8, 8, 8, isCsd ? 6 : 1, 1, 1, 1].forEach((value, index) => bytes.writeInt16LE(value, 40 + index * 2));
    bytes.writeInt16LE(2, 70);
    bytes.writeInt16LE(8, 72);
    for (let i = 0; i < 8; i++) bytes.writeFloatLE(1, 76 + i * 4);
    bytes.writeFloatLE(352, 108);
    bytes.writeFloatLE(1, 112);
    bytes.writeInt16LE(1, 254);
    for (let row = 0; row < 3; row++) bytes.writeFloatLE(1, 280 + row * 20);
    bytes.write('n+1\0', 344);
    for (let i = 352; i < bytes.length; i++) bytes[i] = i < 352 + 512 ? 10 + i % 8 : 0;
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
            React.createElement(Viewer, {fileUrl:'/fixture/'+name, fileName:name, isMask:true, isCsd:${isCsd}})));
        window.hideViewer = () => root.unmount();
        window.showViewer('first.nii');
        <\/script>`,
        })
    );
    await page.goto('/niivue-test');
    await expect(page.locator('canvas')).toBeVisible();
    if (isCsd) await expect(page.locator('#csd-status')).toHaveText(/\d+ glyphs/);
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
    if (isCsd) {
        await expect(page.locator('#csd-status')).toHaveText(/\d+ glyphs/);
        await page.getByLabel('CSD glyphs').uncheck();
        await page.getByLabel('CSD glyphs').check();
        await expect(page.locator('#csd-status')).toHaveText(/\d+ glyphs/);
    }
    await page.screenshot({ path: `test-results/niivue-react${isCsd ? '-csd' : ''}.png` });
    await page.evaluate(() => window.hideViewer());
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(errors).toEqual([]);
});

// Opt-in network check; set NIIVUE_ZARR_TEST_URL to a public OME-Zarr store.
test('native OME-Zarr viewer renders a real store', async ({ page }) => {
    test.skip(!process.env.NIIVUE_ZARR_TEST_URL, 'Requires an explicit test store');
    test.setTimeout(120000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/niivue-zarr-test', route => route.fulfill({contentType:'text/html',body:`
      <div id="root" style="width:1000px;height:750px"></div><script type="module">
      import RefreshRuntime from '/@react-refresh';
      RefreshRuntime.injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => {}; window.$RefreshSig$ = () => type => type;
      window.__vite_plugin_react_preamble_installed__ = true;
      const React = (await import('/node_modules/.vite/deps/react.js')).default;
      const {createRoot} = (await import('/node_modules/.vite/deps/react-dom_client.js')).default;
      const Viewer = (await import('/src/features/ProjectDataS3/components/NiiVueViewer.tsx')).default;
      createRoot(document.getElementById('root')).render(React.createElement(Viewer, {
        fileUrl:${JSON.stringify(process.env.NIIVUE_ZARR_TEST_URL)},fileName:'OME-Zarr test',isOmeZarr:true
      }));
      </script>`}));
    await page.goto('/niivue-zarr-test');
    await expect(page.locator('canvas')).toBeVisible({timeout:90000});
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.getByRole('combobox',{name:'View'}).selectOption('combined');
    await page.screenshot({path:'test-results/niivue-native-zarr.png'});
    expect(errors).toEqual([]);
});

// Importing the viewer is part of the app route graph, including discovery pages.
test('universal dataset search boots with the upgraded viewer installed', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/public-datasets');
    await expect(page.getByRole('heading', { name: 'Public datasets', exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Search public datasets' })).toBeVisible();
    expect(errors).toEqual([]);
});
