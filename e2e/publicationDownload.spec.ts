import { test, expect, type Page } from '@playwright/test';
import { once } from 'node:events';
import { statSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

const MEGABYTE = 1024 * 1024;
const FILE_BYTES = 64 * MEGABYTE;

const publication = {
    _id: '5f1e0a1b2c3d4e5f60718294',
    slug: 'download-test',
    name: 'Download test',
    desc: 'Files for the download test',
    authors: [],
    contributors: [],
    releases: [],
    groups: [{ _id: 'group-1', name: 'Scans', selectedPaths: ['data/'] }],
};

// Stands in for S3. Playwright's route.fulfill sends a body in one piece, so it cannot show a download partway.
let storage: Server | undefined;
let sentBytes = 0;
let droppedByBrowser = false;

async function startStorage(respondWith: 'whole file' | 'half, then wait' | 'expired link') {
    sentBytes = 0;
    droppedByBrowser = false;
    const server = createServer((_request, response) => {
        const headers = { 'access-control-allow-origin': '*' };
        if (respondWith === 'expired link') {
            response.writeHead(403, headers).end('<Error><Message>Request has expired</Message></Error>');
            return;
        }
        response.on('close', () => (droppedByBrowser = !response.writableFinished));
        response.writeHead(200, { ...headers, 'content-length': String(FILE_BYTES) });
        const send = async () => {
            const stopAt = respondWith === 'whole file' ? FILE_BYTES : FILE_BYTES / 2;
            while (sentBytes < stopAt) {
                if (!response.write(Buffer.alloc(MEGABYTE, 1))) await once(response, 'drain');
                sentBytes += MEGABYTE;
            }
            if (respondWith === 'whole file') response.end();
        };
        void send();
    });
    storage = server;
    await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
    return `http://localhost:${(server.address() as AddressInfo).port}/scan.nii?X-Amz-Signature=test`;
}

async function openPublication(page: Page, fileUrl: string, saveAs: 'folder' | 'zip') {
    await page.addInitScript((mode) => {
        // The browser's own folder picker cannot be driven by a test. This hands the page a real folder in its
        // private file system instead, or takes the picker away, which makes the page build a ZIP.
        const picker = mode === 'folder' ? () => navigator.storage.getDirectory() : undefined;
        Object.defineProperty(window, 'showDirectoryPicker', { configurable: true, value: picker });
    }, saveAs);
    await page.route(
        (url) => url.pathname.startsWith('/api/'),
        (route) => {
            const { pathname } = new URL(route.request().url());
            if (pathname.endsWith('/pub/s3view'))
                return route.fulfill({
                    json: { folders: [], files: [{ name: 'scan.nii', key: 'data/scan.nii', size: FILE_BYTES }] },
                });
            if (pathname.endsWith('/pub/s3download')) return route.fulfill({ json: { url: fileUrl } });
            if (pathname.endsWith('/pub')) return route.fulfill({ json: { count: 1, pubs: [publication] } });
            return route.fulfill({ json: {} });
        }
    );
    await page.goto(`/publications/${publication.slug}`);
    await page.getByRole('button', { name: 'Download folder: data' }).click();
    if (saveAs === 'folder') await page.getByRole('button', { name: 'Choose subfolder' }).click();
}

const savedFileBytes = (page: Page) =>
    page.evaluate(async () => {
        const root = await navigator.storage.getDirectory();
        const folder = await root.getDirectoryHandle('data');
        const handle = await folder.getFileHandle('scan.nii');
        return (await handle.getFile()).size;
    });

async function cancelPartway(page: Page, saveAs: 'folder' | 'zip') {
    await openPublication(page, await startStorage('half, then wait'), saveAs);
    await expect.poll(() => sentBytes).toBe(FILE_BYTES / 2);
    await page.getByRole('status').getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('status')).toContainText('Download cancelled.');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect.poll(() => droppedByBrowser).toBe(true);
}

test.afterEach(() => {
    storage?.closeAllConnections();
    storage?.close();
});

test('saves a large publication file to a folder', async ({ page }) => {
    await openPublication(page, await startStorage('whole file'), 'folder');
    await expect(page.getByText(/^Downloaded 1 file to/)).toBeVisible();
    expect(await savedFileBytes(page)).toBe(FILE_BYTES);
});

test('saves a large publication file in a ZIP', async ({ page }) => {
    const zipSaved = page.waitForEvent('download');
    await openPublication(page, await startStorage('whole file'), 'zip');
    const zip = await zipSaved;
    expect(zip.suggestedFilename()).toBe('data.zip');
    expect(statSync(await zip.path()).size).toBeGreaterThan(FILE_BYTES);
    await expect(page.getByText('Downloaded 1 file.')).toBeVisible();
});

test('cancels a folder download partway', async ({ page }) => {
    await cancelPartway(page, 'folder');
    expect(await savedFileBytes(page)).toBe(0);
    await expect(page.getByRole('button', { name: 'Download folder: data' })).toBeEnabled();
});

test('cancels a zip download partway', async ({ page }) => {
    await cancelPartway(page, 'zip');
    await expect(page.getByRole('button', { name: 'Download folder: data' })).toBeEnabled();
});

for (const saveAs of ['folder', 'zip'] as const) {
    test(`reports an expired link in a ${saveAs} download`, async ({ page }) => {
        await openPublication(page, await startStorage('expired link'), saveAs);
        await expect(page.getByRole('alert')).toHaveText(/^Could not download (data\/)?scan\.nii \(403\)\.$/);
    });
}
