import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

    it.each([
        {
            state: 'an empty prefix',
            response: { ok: true, text: async () => s3Level({}) },
            text: 'No files found in this prefix.',
        },
        { state: 'a failed request', response: { ok: false, status: 403 }, text: 'Failed to load S3 objects (403)' },
    ])('shows loading and then a notice for $state', async ({ response, text }) => {
        vi.mocked(fetch).mockResolvedValue(response as never);
        render(<PublicS3PathBrowser bucketName="bucket" rootPrefix="root/" selectedPaths={[]} onChange={vi.fn()} />);
        expect(screen.getByText('Loading objects...')).toBeInTheDocument();
        expect(await screen.findByText(text)).toBeInTheDocument();
        expect(screen.queryByText('Loading objects...')).not.toBeInTheDocument();
    });

    it('goes back to the new root when the root prefix changes', async () => {
        const { rerender } = render(
            <PublicS3PathBrowser
                bucketName="publication-bucket"
                rootPrefix="root/"
                selectedPaths={[]}
                onChange={vi.fn()}
            />
        );
        fireEvent.click(await screen.findByText('analysis'));
        await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.stringContaining('prefix=root%2Fanalysis%2F')));

        rerender(
            <PublicS3PathBrowser
                bucketName="publication-bucket"
                rootPrefix="other/"
                selectedPaths={[]}
                onChange={vi.fn()}
            />
        );

        await waitFor(() => expect(fetch).toHaveBeenLastCalledWith(expect.stringContaining('prefix=other%2F')));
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

    describe('with two files in the root', () => {
        beforeEach(() => {
            vi.stubGlobal(
                'fetch',
                vi.fn(async () => ({
                    ok: true,
                    text: async () => s3Level({ files: ['root/a.txt', 'root/b.txt'] }),
                }))
            );
        });

        const renderBrowser = (selectedPaths: string[], onChange = vi.fn()) => {
            render(
                <PublicS3PathBrowser
                    bucketName="publication-bucket"
                    rootPrefix="root/"
                    selectedPaths={selectedPaths}
                    onChange={onChange}
                />
            );
            return onChange;
        };

        it('lists selected paths sorted, labelled relative to the root, each with a remove button', async () => {
            renderBrowser(['root/b.txt', 'root/a/c.txt']);
            await screen.findByText('a.txt');

            const chips = screen.getAllByTitle(/^root\//);
            expect(chips.map((chip) => chip.getAttribute('title'))).toEqual(['root/a/c.txt', 'root/b.txt']);
            expect(within(chips[0]).getByText('a/c.txt')).toBeInTheDocument();
            expect(within(chips[1]).getByText('b.txt')).toBeInTheDocument();
            expect(within(chips[0]).getByRole('button', { name: 'Remove root/a/c.txt' })).toBeInTheDocument();
        });

        it('removes only the clicked path from the selection', async () => {
            const onChange = renderBrowser(['root/b.txt', 'root/a.txt']);
            await screen.findByText('a.txt');

            fireEvent.click(screen.getByRole('button', { name: 'Remove root/b.txt' }));

            expect(onChange).toHaveBeenCalledTimes(1);
            expect(onChange).toHaveBeenCalledWith(['root/a.txt']);
        });

        it('flashes only the jumped-to row and clears the flash after 1.5 seconds', async () => {
            vi.useFakeTimers({ shouldAdvanceTime: true, toFake: ['setTimeout', 'clearTimeout'] });
            try {
                renderBrowser(['root/b.txt']);
                await screen.findByText('a.txt');

                fireEvent.click(screen.getByTitle('Show root/b.txt in tree'));

                const rows = screen.getAllByTestId('path-browser-row');
                expect(rows).toHaveLength(2);
                const [firstRow, flashedRow] = rows;
                await waitFor(() => expect(emotionRulesFor(flashedRow)).toMatch(/animation:[^;]*1\.5s/));
                expect(emotionRulesFor(firstRow)).not.toContain('animation');

                act(() => {
                    vi.advanceTimersByTime(1000);
                });
                expect(emotionRulesFor(screen.getAllByTestId('path-browser-row')[1])).toMatch(/animation/);

                act(() => {
                    vi.advanceTimersByTime(1000);
                });
                await waitFor(() =>
                    expect(emotionRulesFor(screen.getAllByTestId('path-browser-row')[1])).not.toContain('animation')
                );
            } finally {
                vi.useRealTimers();
            }
        });
    });
});
