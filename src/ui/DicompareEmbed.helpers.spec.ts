import { afterEach, expect, it, vi } from 'vitest';
import {
    DicompareKitError,
    dicompareBaseUrl,
    dicompareEditUrl,
    loadDicompareRenderer,
    reportAcquisitionStubs,
    reportResultsForDisplay,
} from './DicompareEmbed.helpers';

afterEach(() => document.getElementById('dicompare-embed-css')?.remove());

it('defaults the base to /dicompare/ and adds a trailing slash', () => {
    expect(dicompareBaseUrl()).toBe('/dicompare/');
    expect(dicompareBaseUrl('https://x.org/dc')).toBe('https://x.org/dc/');
    expect(dicompareBaseUrl('/dc/')).toBe('/dc/');
});

it('builds the edit URL with an absolute warehouse URL and optional project', () => {
    const base = '/dicompare/';
    const wh = 'https://brainlife.io/api/warehouse';
    expect(dicompareEditUrl({ base, warehouseUrl: wh, protocolId: 'p1' })).toBe(
        '/dicompare/workspace?brainlife=https%3A%2F%2Fbrainlife.io%2Fapi%2Fwarehouse&protocol=p1'
    );
    expect(dicompareEditUrl({ base, warehouseUrl: '/api/warehouse', protocolId: 'p1' })).toContain(
        encodeURIComponent(`${window.location.origin}/api/warehouse`)
    );
    expect(dicompareEditUrl({ base, warehouseUrl: wh, protocolId: 'p1', projectId: 'j1' })).toMatch(/&project=j1$/);
});

it('adds an encoded label and version only with a project', () => {
    const args = { base: '/d/', warehouseUrl: 'https://b.io/w', protocolId: 'p', label: '3T baseline', version: 2 };
    const without = dicompareEditUrl(args);
    expect(without).not.toContain('label=');
    expect(without).not.toContain('version=');
    expect(dicompareEditUrl({ ...args, projectId: 'j' })).toMatch(/&project=j&label=3T%20baseline&version=2$/);
});

it('adds the CSS link only once', async () => {
    const importer = vi.fn().mockResolvedValue({ DicompareSchemaRenderer: class {} });
    await loadDicompareRenderer('/dicompare/', 'DicompareSchemaRenderer', importer);
    await loadDicompareRenderer('/dicompare/', 'DicompareSchemaRenderer', importer);
    expect(document.querySelectorAll('#dicompare-embed-css')).toHaveLength(1);
    expect(importer).toHaveBeenCalledWith('/dicompare/embed/DicompareSchemaRenderer.js');
});

it('rejects with DicompareKitError when the module lacks the export', async () => {
    await expect(
        loadDicompareRenderer('/dicompare/', 'DicompareReportRenderer', async () => ({}))
    ).rejects.toBeInstanceOf(DicompareKitError);
});

it('makes one empty stub per compliance result', () => {
    expect(reportAcquisitionStubs([1, 2, 3])).toEqual([{}, {}, {}]);
});

it('encodes the protocol and project ids', () => {
    const url = dicompareEditUrl({
        base: '/d/',
        warehouseUrl: 'https://b.io/w',
        protocolId: 'a&b',
        projectId: 'c d',
    });
    expect(url).toContain('&protocol=a%26b');
    expect(url).toContain('&project=c%20d');
});

describe('reportResultsForDisplay', () => {
    it('replaces error: true with readable text and leaves other results alone', () => {
        const ok = { acquisitionName: 'a', results: [] };
        const out = reportResultsForDisplay([{ acquisitionName: 'b', error: true, results: [] }, ok]);
        expect(out[0]).toEqual({
            acquisitionName: 'b',
            error: 'missing from the session or not checked',
            results: [],
        });
        expect(out[1]).toBe(ok);
    });
});

it('adds embed=1 and the theme last', () => {
    expect(
        dicompareEditUrl({ base: '/d/', warehouseUrl: 'https://b.io/w', protocolId: 'p', embed: { theme: 'dark' } })
    ).toMatch(/&protocol=p&embed=1&theme=dark$/);
});
