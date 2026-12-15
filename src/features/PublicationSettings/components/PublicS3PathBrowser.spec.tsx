import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicS3PathBrowser from './PublicS3PathBrowser';

function s3Level({ folders = [], files = [] }: { folders?: string[]; files?: string[] }) {
    return `<?xml version="1.0" encoding="UTF-8"?>
        <ListBucketResult>
            ${folders.map((prefix) => `<CommonPrefixes><Prefix>${prefix}</Prefix></CommonPrefixes>`).join('')}
            ${files
                .map(
                    (key) => `<Contents>
                        <Key>${key}</Key>
                        <Size>2048</Size>
                        <LastModified>2026-07-22T12:00:00.000Z</LastModified>
                    </Contents>`
                )
                .join('')}
        </ListBucketResult>`;
}

function emotionRulesFor(element: Element) {
    const emotionClass = Array.from(element.classList).find((name) => name.startsWith('css-')) ?? '';
    const css = Array.from(document.querySelectorAll('style[data-emotion]'))
        .map((style) => style.textContent)
        .join('');
    return css
        .split('}')
        .filter((rule) => rule.includes(`.${emotionClass}{`))
        .join('}');
}

describe('PublicS3PathBrowser', () => {
    const scrollIntoView = vi.fn();

    beforeEach(() => {
        vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
            callback(0);
            return 1;
        });
        Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', {
            configurable: true,
            value: scrollIntoView,
        });
        vi.stubGlobal(
            'fetch',
            vi.fn(async (input: RequestInfo | URL) => {
                const prefix = new URL(String(input)).searchParams.get('prefix');
                const xml =
                    prefix === 'root/analysis/'
                        ? s3Level({ files: ['root/analysis/result.nii.gz'] })
                        : s3Level({ folders: ['root/analysis/'] });
                return { ok: true, text: async () => xml };
            })
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        vi.clearAllMocks();
    });

    it('navigates to a selected path and briefly highlights its row', async () => {
        const onChange = vi.fn();
        render(
            <PublicS3PathBrowser
                bucketName="publication-bucket"
                rootPrefix="root/"
                selectedPaths={['root/analysis/result.nii.gz']}
                onChange={onChange}
            />
        );

        fireEvent.click(screen.getByTitle('Show root/analysis/result.nii.gz in tree'));

        const fileName = await screen.findByText('result.nii.gz');
        const row = fileName.closest('[data-testid="path-browser-row"]');
        expect(emotionRulesFor(row as Element)).toMatch(/animation:[^;]*1\.5s/);
        await waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' }));
        expect(fetch).toHaveBeenCalledWith(expect.stringContaining('prefix=root%2Fanalysis%2F'));
        expect(onChange).not.toHaveBeenCalled();
    });
});
