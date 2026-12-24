import { describe, expect, it } from 'vitest';
import { resolveIntegrationUrl, safeIframeUrl } from './Panel.helpers';

describe('safeIframeUrl', () => {
    it('allows https URLs unchanged', () => {
        const url = 'https://neuroglancer-demo.appspot.com/#!%7B%22layout%22:%22xy%22%7D';
        expect(safeIframeUrl(url)).toBe(url);
    });

    it.each([
        'javascript:alert(1)',
        ' JavaScript:alert(1)',
        'java\nscript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
        'http://example.com',
        '/relative/path',
        '',
        undefined,
        null,
        { toString: () => 'https://example.com' },
    ])('rejects %j', (url) => {
        expect(safeIframeUrl(url)).toBeUndefined();
    });
});

describe('resolveIntegrationUrl', () => {
    const prefix = 'https://connects.brainlife.io/tractsexplorer/';
    const explorer = {
        id: 'tractsexplorer',
        title: 'TractsExplorer',
        prefix,
        startUrl: `${prefix}explorer.html?embed=1`,
    };

    it('opens the start page when no address is given', () => {
        expect(resolveIntegrationUrl(explorer)).toBe(`${prefix}explorer.html?embed=1`);
    });

    it('keeps an address under the prefix, with its view in the hash', () => {
        const url = `${prefix}explorer.html?embed=1#thr=thr-15&tab=tract&tract=leftArc&n=ab12`;
        expect(resolveIntegrationUrl(explorer, url)).toBe(url);
    });

    it('adds embed=1 so the app hides its own chat column', () => {
        expect(resolveIntegrationUrl(explorer, `${prefix}explorer.html?thr=thr-15#tab=tract`)).toBe(
            `${prefix}explorer.html?thr=thr-15&embed=1#tab=tract`
        );
    });

    it.each([
        'https://tractsexplorer.neurodata.io/explorer.html',
        'https://connects.brainlife.io/dashboard',
        'https://connects.brainlife.io/tractsexplorer',
        'https://connects.brainlife.io/tractsexplorer/../dashboard',
        'https://connects.brainlife.io/tractsexplorer/%2e%2e/dashboard',
        'https://connects.brainlife.io.evil.com/tractsexplorer/explorer.html',
        'http://connects.brainlife.io/tractsexplorer/explorer.html',
        'javascript:alert(1)',
        '/tractsexplorer/explorer.html',
        '',
        42,
        null,
    ])('refuses %j', (url) => {
        expect(resolveIntegrationUrl(explorer, url)).toBeNull();
    });

    it('refuses everything for an unknown app', () => {
        expect(resolveIntegrationUrl(undefined)).toBeNull();
        expect(resolveIntegrationUrl(undefined, `${prefix}explorer.html`)).toBeNull();
    });

    it('allows http only for a local prefix', () => {
        const local = {
            ...explorer,
            prefix: 'http://localhost:8000/',
            startUrl: 'http://localhost:8000/explorer.html',
        };
        expect(resolveIntegrationUrl(local, 'http://localhost:8000/explorer.html?embed=1')).toBe(
            'http://localhost:8000/explorer.html?embed=1'
        );
        expect(resolveIntegrationUrl(local, 'http://localhost:8001/explorer.html')).toBeNull();
    });
});
