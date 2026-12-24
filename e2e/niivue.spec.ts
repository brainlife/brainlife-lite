import { Buffer } from 'node:buffer';
import { test, expect, type Page } from '@playwright/test';

// set by the test page below
interface ViewerWindow extends Window {
    showViewer: (name: string) => void;
    hideViewer: () => void;
}

function niftiBytes(isCsd: boolean) {
    const bytes = Buffer.alloc(352 + 8 ** 3 * (isCsd ? 6 : 1));
    bytes.writeInt32LE(348, 0);
    [isCsd ? 4 : 3, 8, 8, 8, isCsd ? 6 : 1, 1, 1, 1].forEach((value, index) =>
        bytes.writeInt16LE(value, 40 + index * 2)
    );
    bytes.writeInt16LE(2, 70);
    bytes.writeInt16LE(8, 72);
    for (let i = 0; i < 8; i++) bytes.writeFloatLE(1, 76 + i * 4);
    bytes.writeFloatLE(352, 108);
    bytes.writeFloatLE(1, 112);
    bytes.writeInt16LE(1, 254);
    for (let row = 0; row < 3; row++) bytes.writeFloatLE(1, 280 + row * 20);
    bytes.write('n+1\0', 344);
    for (let i = 352; i < bytes.length; i++) bytes[i] = i < 352 + 512 ? 10 + (i % 8) : 0;
    return bytes;
}

const expectGlyphs = (page: Page) => expect(page.locator('#csd-status')).toHaveText(/\d+ glyphs/);
const expectNoCsdControls = (page: Page) => expect(page.locator('#csd-status')).toHaveCount(0);

const viewers = [
    {
        name: 'volume',
        isCsd: false,
        screenshot: 'niivue-react',
        checkOverlay: expectNoCsdControls,
        checkOverlayToggle: expectNoCsdControls,
    },
    {
        name: 'CSD overlay',
        isCsd: true,
        screenshot: 'niivue-react-csd',
        checkOverlay: expectGlyphs,
        checkOverlayToggle: async (page: Page) => {
            await expectGlyphs(page);
            await page.getByLabel('CSD glyphs').uncheck();
            await page.getByLabel('CSD glyphs').check();
            await expectGlyphs(page);
        },
    },
];

for (const { name, isCsd, screenshot, checkOverlay, checkOverlayToggle } of viewers)
    test(`NiiVue ${name} renders and survives StrictMode, file changes, and unmount`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        const bytes = niftiBytes(isCsd);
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
        const Viewer = (await import('/src/ui/NiiVue/NiiVueViewer.tsx')).default;
        const root = createRoot(document.getElementById('root'));
        window.showViewer = name => root.render(React.createElement(React.StrictMode, null,
            React.createElement(Viewer, {fileUrl:'/fixture/'+name, fileName:name, isMask:true, isCsd:${isCsd}})));
        window.hideViewer = () => root.unmount();
        window.showViewer('first.nii');
        </script>`,
            })
        );
        await page.goto('/niivue-test');
        await expect(page.locator('canvas')).toBeVisible();
        await checkOverlay(page);
        await expect.poll(() => page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.width)).toBeGreaterThan(0);
        await expect(page.getByRole('combobox', { name: 'View' })).toHaveValue('3d');
        for (const mode of ['combined', 'slices', '3d']) {
            await page.getByRole('combobox', { name: 'View' }).selectOption(mode);
            await expect(page.locator('canvas')).toBeVisible();
        }
        await page.evaluate(() => (window as unknown as ViewerWindow).showViewer('second.nii'));
        await expect(page.locator('canvas')).toBeVisible();
        await expect(page.locator('[role="alert"]')).toHaveCount(0);
        expect(
            await page.locator('canvas').evaluate((c: HTMLCanvasElement) => c.getContext('webgl2')?.isContextLost())
        ).toBe(false);
        await checkOverlayToggle(page);
        await page.screenshot({ path: `test-results/${screenshot}.png` });
        await page.evaluate(() => (window as unknown as ViewerWindow).hideViewer());
        await expect(page.locator('canvas')).toHaveCount(0);
        expect(errors).toEqual([]);
    });

// Importing the viewer is part of the app route graph, including discovery pages.
test('universal dataset search boots with the upgraded viewer installed', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/public-datasets');
    await expect(page.getByRole('heading', { name: 'Public datasets', exact: true })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Search public datasets' })).toBeVisible();
    expect(errors).toEqual([]);
});
