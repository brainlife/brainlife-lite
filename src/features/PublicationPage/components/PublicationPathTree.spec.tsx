import axiosInstance from '@/app/axios.config';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationPathTree from './PublicationPathTree';
import { downloadCollection } from '@/domains/publication/publicationDownloads';

const { enqueueSnackbar } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn() }));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar }) }));

vi.mock('@/domains/publication/publicationDownloads', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/domains/publication/publicationDownloads')>()),
    downloadCollection: vi.fn(),
}));

vi.mock('@/app/axios.config', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

function emotionRulesFor(element: Element) {
    const emotionClass = Array.from(element.classList).find((name) => name.startsWith('css-')) ?? '';
    const css = Array.from(document.querySelectorAll('style[data-emotion]'))
        .map((style) => style.textContent)
        .join('')
        .replace(/\s+/g, '');
    return css
        .split('}')
        .filter((rule) => rule.includes(`.${emotionClass}{`))
        .join('}');
}

const DIVIDER_TOP = 'border-top:1px solid var(--mui-palette-divider);'.replace(/\s+/g, '');
const datasetOne = 'aaaaaaaaaaaaaaaaaaaaaaaa';
const datasetTwo = 'bbbbbbbbbbbbbbbbbbbbbbbb';

const folder = (key: string) => ({
    name: key.replace(/\/$/, '').split('/').pop() || key,
    key,
    isFile: false,
    isFolder: true,
});

const file = (key: string, size: number) => ({
    name: key.split('/').pop() || key,
    key,
    isFile: true,
    isFolder: false,
    size,
});

function mockLevels() {
    const levels = {
        'project/': {
            folders: [folder('project/datasets/')],
            files: [],
        },
        'project/datasets/': {
            folders: [folder(`project/datasets/${datasetOne}/`), folder(`project/datasets/${datasetTwo}/`)],
            files: [],
        },
        [`project/datasets/${datasetOne}/`]: {
            folders: [],
            files: [file(`project/datasets/${datasetOne}/t1.nii.gz`, 1024)],
        },
        [`project/datasets/${datasetTwo}/`]: {
            folders: [],
            files: [file(`project/datasets/${datasetTwo}/dwi.nii.gz`, 2048)],
        },
    };

    vi.mocked(axiosInstance.get).mockImplementation(async (_url, config) => {
        const prefix = (config?.params as { prefix?: string })?.prefix as keyof typeof levels;
        return { data: levels[prefix] } as never;
    });
}

describe('PublicationPathTree subject view', () => {
    afterEach(() => vi.unstubAllGlobals());
    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(downloadCollection).mockReset();
        mockLevels();
    });

    it('discovers dataset folders and flattens files under metadata subjects', async () => {
        vi.mocked(axiosInstance.post).mockImplementation(async (url) => {
            if (url.endsWith('dataset/meta-by-ids')) {
                return {
                    data: {
                        byDataset: {
                            [datasetOne]: { subject: '01', datatype: 'neuro/anat/t1w', cohort: 'HCP' },
                            [datasetTwo]: {
                                subject: '01',
                                datatype: 'neuro/dwi',
                                datatype_tags: ['preprocessed'],
                            },
                        },
                    },
                } as never;
            }
            if (url.endsWith('dataset/cohorts-by-keys')) {
                return {
                    data: { byDataset: { [datasetOne]: 'HCP', [datasetTwo]: 'PING' } },
                } as never;
            }
            throw new Error(`Unexpected request: ${url}`);
        });

        render(
            <PublicationPathTree
                paths={[folder('project/')]}
                publicationId="publication-id"
                groupId="group-id"
                groupBySubject
            />
        );

        const subjectButton = await screen.findByRole('button', { name: /Subject: 01/i });
        expect(screen.getByText('2 datasets')).toBeInTheDocument();
        expect(screen.getByText('T1W')).toHaveAttribute('title', 'Datatype: neuro/anat/t1w');
        expect(screen.getByText('DWI')).toHaveAttribute('title', 'Datatype: neuro/dwi');
        expect(screen.getByRole('button', { name: 'HCP' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('button', { name: 'PING' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByText('Size')).toBeInTheDocument();

        fireEvent.click(subjectButton);

        expect(await screen.findByText('t1.nii.gz')).toBeInTheDocument();
        expect(await screen.findByText('dwi.nii.gz')).toBeInTheDocument();
        expect(screen.getByText('1.00 KB')).toBeInTheDocument();
        expect(screen.getByText('2.00 KB')).toBeInTheDocument();
        expect(screen.getByText('2 files')).toBeInTheDocument();
        expect(axiosInstance.post).toHaveBeenCalledWith(expect.stringContaining('dataset/meta-by-ids'), {
            datasetIds: [datasetOne, datasetTwo],
        });

        fireEvent.click(screen.getByRole('button', { name: 'PING' }));
        expect(await screen.findByText('1 dataset')).toBeInTheDocument();
        expect(screen.queryByText('DWI')).not.toBeInTheDocument();
    });

    it('colors diffusion-derived CSD and PEAKS datatypes', async () => {
        vi.mocked(axiosInstance.post).mockImplementation(async (url) => {
            if (url.endsWith('dataset/meta-by-ids')) {
                return {
                    data: {
                        byDataset: {
                            [datasetOne]: { subject: '01', datatype: 'neuro/csd' },
                            [datasetTwo]: { subject: '01', datatype: 'neuro/peaks' },
                        },
                    },
                } as never;
            }
            return { data: { byDataset: {} } } as never;
        });

        render(
            <PublicationPathTree
                paths={[folder('project/')]}
                publicationId="publication-id"
                groupId="group-id"
                groupBySubject
            />
        );

        expect(emotionRulesFor(await screen.findByText('CSD'))).toContain('color:var(--mui-palette-primary-main);');
        expect(emotionRulesFor(screen.getByText('PEAKS'))).toContain('color:var(--mui-palette-primary-main);');
    });

    it('keeps discovered datasets visible when metadata cannot be loaded', async () => {
        vi.mocked(axiosInstance.post).mockImplementation(async (url) => {
            if (url.endsWith('dataset/meta-by-ids')) throw new Error('metadata unavailable');
            return { data: { byDataset: {} } } as never;
        });

        render(
            <PublicationPathTree
                paths={[folder('project/')]}
                publicationId="publication-id"
                groupIndex={0}
                groupBySubject
            />
        );

        expect(await screen.findByRole('button', { name: /Subject: \(unknown\)/i })).toBeInTheDocument();
        await waitFor(() => expect(screen.getByText('metadata unavailable')).toBeInTheDocument());
    });

    it('hides datasets without cohort metadata when the publication is restricted', async () => {
        vi.mocked(axiosInstance.post).mockImplementation(async (url) => {
            if (url.endsWith('dataset/meta-by-ids')) {
                return {
                    data: {
                        byDataset: {
                            [datasetOne]: { subject: '01', datatype: 'neuro/anat/t1w', cohort: 'HCP' },
                            [datasetTwo]: { subject: '01', datatype: 'neuro/dwi' },
                        },
                    },
                } as never;
            }
            return { data: { byDataset: {} } } as never;
        });

        render(
            <PublicationPathTree
                paths={[folder('project/')]}
                publicationId="publication-id"
                groupId="group-id"
                groupBySubject
                cohortRestrict
                allowedCohorts={['HCP']}
            />
        );

        expect(await screen.findByText('1 dataset')).toBeInTheDocument();
        expect(screen.getByText('T1W')).toBeInTheDocument();
        expect(screen.queryByText('DWI')).not.toBeInTheDocument();
    });

    it('keeps the selected path browser unchanged in flat mode', () => {
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="publication-id" groupId="group-id" />);

        expect(screen.getByRole('button', { name: 'project' })).toBeInTheDocument();
        expect(screen.queryByText('Datasets grouped by subject')).not.toBeInTheDocument();
        expect(axiosInstance.post).not.toHaveBeenCalled();
    });

    it.each([
        { state: 'an empty folder', response: async () => ({ data: { folders: [], files: [] } }), failed: false },
        { state: 'a failed listing', response: () => Promise.reject(new Error('denied')), failed: true },
    ])('shows a notice in place of the rows for $state', async ({ response, failed }) => {
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="publication-id" groupId="group-id" />);
        vi.mocked(axiosInstance.get).mockImplementation(response as never);
        fireEvent.click(screen.getByRole('button', { name: 'project' }));
        expect(screen.getByText('Loading objects...')).toBeInTheDocument();
        await waitFor(() => expect(screen.queryByText('Loading objects...')).not.toBeInTheDocument());
        const emptyNotice = screen.queryByText('No files found in this location.');
        expect(!!emptyNotice).toBe(!failed);
    });

    it('shows size and download controls for files loaded inside folders', async () => {
        vi.mocked(axiosInstance.get).mockResolvedValue({
            data: {
                folders: [],
                files: [
                    {
                        name: 'nested.nii.gz',
                        key: 'project/nested.nii.gz',
                        isFolder: false,
                        size: 2048,
                    },
                ],
            },
        } as never);

        render(<PublicationPathTree paths={[folder('project/')]} publicationId="publication-id" groupId="group-id" />);

        fireEvent.click(screen.getByRole('button', { name: 'project' }));

        expect(await screen.findByText('nested.nii.gz')).toBeInTheDocument();
        expect(screen.getByText('2.00 KB')).toBeInTheDocument();
        expect(screen.getByTitle('Download nested.nii.gz')).toBeInTheDocument();
    });

    it('requests a publication-scoped signed URL when downloading a file', async () => {
        const open = vi.spyOn(window, 'open').mockReturnValue(null);
        vi.mocked(axiosInstance.get).mockImplementation(async (url, config) => {
            if (url.endsWith('pub/s3download')) {
                expect(config?.params).toEqual({
                    pubId: 'publication-id',
                    groupId: 'group-id',
                    key: 'project/file.nii.gz',
                });
                return { data: { url: 'https://signed.example/file.nii.gz' } } as never;
            }
            throw new Error(`Unexpected request: ${url}`);
        });

        render(
            <PublicationPathTree
                paths={[file('project/file.nii.gz', 1024)]}
                publicationId="publication-id"
                groupId="group-id"
                bucketName="private-bucket"
            />
        );

        fireEvent.click(screen.getByTitle('Download file.nii.gz'));

        await waitFor(() =>
            expect(open).toHaveBeenCalledWith('https://signed.example/file.nii.gz', '_blank', 'noopener')
        );
        open.mockRestore();
    });

    it('copies full file and folder paths without navigating', async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
        render(
            <PublicationPathTree
                paths={[folder('project/'), file('project/data.nii.gz', 1)]}
                bucketName="bucket"
                rootPrefix="project/"
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Copy folder path: project' }));
        await waitFor(() => expect(writeText).toHaveBeenLastCalledWith('s3://bucket/project/'));
        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenLastCalledWith('Path copied to clipboard', { variant: 'success' })
        );
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Copy file path: data.nii.gz' }));
        await waitFor(() => expect(writeText).toHaveBeenLastCalledWith('s3://bucket/project/data.nii.gz'));
        await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalledTimes(2));
        expect(axiosInstance.get).not.toHaveBeenCalled();
    });

    it('reports clipboard denial', async () => {
        Object.defineProperty(navigator, 'clipboard', {
            configurable: true,
            value: {
                writeText: vi.fn().mockRejectedValue(new Error('denied')),
            },
        });
        render(<PublicationPathTree paths={[folder('project/')]} />);
        fireEvent.click(screen.getByRole('button', { name: 'Copy folder path: project' }));
        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Unable to copy path to clipboard', { variant: 'error' })
        );
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    it('downloads the entire selected subject even while browsing a nested folder', async () => {
        const paths = [folder(`project/datasets/${datasetOne}/`), folder(`project/datasets/${datasetTwo}/`)];
        render(<PublicationPathTree paths={paths} subjectLabel="PO12" publicationId="pub" groupIndex={2} />);
        fireEvent.click(screen.getByRole('button', { name: datasetOne }));
        await screen.findByText('t1.nii.gz');
        fireEvent.click(screen.getByRole('button', { name: 'Download subject PO12' }));
        await waitFor(() => expect(downloadCollection).toHaveBeenCalled());
        const options = vi.mocked(downloadCollection).mock.calls[0][0];
        expect(options.entries.map((entry) => entry.key)).toEqual(paths.map((entry) => entry.key));
        expect(options.name).toBe('subject-PO12');

        vi.mocked(axiosInstance.get).mockResolvedValue({ data: { url: 'https://signed.example/data' } });
        await options.getUrl(file('project/file.nii', 10), options.signal);
        expect(axiosInstance.get).toHaveBeenLastCalledWith(
            expect.stringContaining('pub/s3download'),
            expect.objectContaining({
                params: { pubId: 'pub', groupIdx: 2, key: 'project/file.nii' },
            })
        );
    });

    it('downloads only the selected cohorts for metadata-grouped subjects', async () => {
        vi.mocked(axiosInstance.post).mockImplementation(async (url) => ({
            data: {
                byDataset: url.endsWith('meta-by-ids')
                    ? {
                          [datasetOne]: { subject: '01', cohort: 'HCP' },
                          [datasetTwo]: { subject: '01', cohort: 'PING' },
                      }
                    : {},
            },
        }));
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="pub" groupBySubject />);
        await screen.findByRole('button', { name: 'Download subject 01' });
        fireEvent.click(screen.getByRole('button', { name: 'PING' }));
        fireEvent.click(screen.getByRole('button', { name: 'Download subject 01' }));
        await waitFor(() => expect(downloadCollection).toHaveBeenCalled());
        expect(vi.mocked(downloadCollection).mock.calls[0][0].entries.map((entry) => entry.key)).toEqual([
            `project/datasets/${datasetOne}/`,
        ]);
    });

    it('supports cancelling a folder download and retrying after a failure', async () => {
        vi.mocked(downloadCollection).mockImplementation(
            ({ signal }) =>
                new Promise((_resolve, reject) => {
                    signal.addEventListener('abort', () => reject(new DOMException('Cancelled', 'AbortError')));
                })
        );
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="pub" />);
        fireEvent.click(screen.getByRole('button', { name: 'Download folder: project' }));
        expect(screen.getByRole('button', { name: 'Download folder: project' })).toBeDisabled();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Download cancelled'));
        vi.mocked(downloadCollection).mockRejectedValue(new Error('Connection failed'));
        fireEvent.click(screen.getByRole('button', { name: 'Download folder: project' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Connection failed');
        expect(screen.getByRole('button', { name: 'Download folder: project' })).toBeEnabled();
    });

    it('explains subfolder selection before opening the native picker', async () => {
        const directory = { name: 'Brainlife' } as FileSystemDirectoryHandle;
        const picker = vi.fn().mockResolvedValue(directory);
        vi.stubGlobal('showDirectoryPicker', picker);
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="pub" />);

        fireEvent.click(screen.getByRole('button', { name: 'Download folder: project' }));
        expect(screen.getByRole('dialog')).toHaveTextContent('Downloads/Brainlife');
        expect(picker).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole('button', { name: 'Choose subfolder' }));

        expect(picker).toHaveBeenCalledWith({ mode: 'readwrite', id: 'publication-downloads', startIn: 'downloads' });
        await waitFor(() => expect(downloadCollection).toHaveBeenCalledWith(expect.objectContaining({ directory })));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('keeps rejected picker selections retryable and offers ZIP without folder access', async () => {
        const picker = vi.fn().mockRejectedValue(new DOMException('Blocked or cancelled', 'AbortError'));
        vi.stubGlobal('showDirectoryPicker', picker);
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="pub" />);

        fireEvent.click(screen.getByRole('button', { name: 'Download folder: project' }));
        fireEvent.click(screen.getByRole('button', { name: 'Choose subfolder' }));
        expect(await screen.findByRole('alert')).toHaveTextContent('Create or select a subfolder');
        expect(downloadCollection).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'Choose subfolder' })).toBeEnabled();

        fireEvent.click(screen.getByRole('button', { name: 'Download ZIP' }));
        await waitFor(() =>
            expect(downloadCollection).toHaveBeenCalledWith(expect.objectContaining({ directory: undefined }))
        );
        expect(picker).toHaveBeenCalledTimes(1);
    });

    it('cancels the download dialog without opening a picker or starting a download', () => {
        const picker = vi.fn();
        vi.stubGlobal('showDirectoryPicker', picker);
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="pub" />);
        fireEvent.click(screen.getByRole('button', { name: 'Download folder: project' }));
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(picker).not.toHaveBeenCalled();
        expect(downloadCollection).not.toHaveBeenCalled();
    });

    it('loads all listing pages before showing a folder', async () => {
        vi.mocked(axiosInstance.get).mockImplementation(async (_url, config) => ({
            data: (config?.params as { continuationToken?: string }).continuationToken
                ? {
                      folders: [],
                      files: [file('project/second.txt', 2)],
                      isTruncated: false,
                  }
                : {
                      folders: [],
                      files: [file('project/first.txt', 1)],
                      isTruncated: true,
                      nextContinuationToken: 'next',
                  },
        }));
        render(<PublicationPathTree paths={[folder('project/')]} publicationId="pub" />);
        fireEvent.click(screen.getByRole('button', { name: 'project' }));
        expect(await screen.findByText('second.txt')).toBeInTheDocument();
        expect(screen.getByText('first.txt')).toBeInTheDocument();
        expect(axiosInstance.get).toHaveBeenLastCalledWith(
            expect.stringContaining('pub/s3view'),
            expect.objectContaining({
                params: { pubId: 'pub', groupIdx: 0, prefix: 'project/', continuationToken: 'next' },
            })
        );
    });
});

describe('PublicationPathTree row styles', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockLevels();
    });

    it('draws a top border on every flat row except the first, and bolds folders but not files', () => {
        render(
            <PublicationPathTree
                paths={[folder('first/'), folder('second/'), file('notes.txt', 10)]}
                publicationId="pub"
            />
        );

        const rowOf = (name: string) => screen.getByRole('button', { name }).parentElement?.parentElement as Element;
        expect(emotionRulesFor(rowOf('first'))).not.toContain(DIVIDER_TOP);
        expect(emotionRulesFor(rowOf('second'))).toContain(DIVIDER_TOP);

        expect(emotionRulesFor(screen.getByRole('button', { name: 'first' }))).toContain('font-weight:600;');
        expect(emotionRulesFor(screen.getByText('notes.txt').closest('button') as Element)).not.toContain(
            'font-weight'
        );
    });

    describe('with two subjects and two cohorts', () => {
        beforeEach(() => {
            vi.mocked(axiosInstance.post).mockImplementation(async (url) => {
                if (url.endsWith('dataset/meta-by-ids')) {
                    return {
                        data: {
                            byDataset: {
                                [datasetOne]: { subject: '01', datatype: 'neuro/anat/t1w', cohort: 'HCP' },
                                [datasetTwo]: { subject: '02', datatype: 'neuro/dwi', cohort: 'PING' },
                            },
                        },
                    } as never;
                }
                return { data: { byDataset: {} } } as never;
            });
        });

        const renderBySubject = () =>
            render(
                <PublicationPathTree
                    paths={[folder('project/')]}
                    publicationId="pub"
                    groupId="group-id"
                    groupBySubject
                />
            );

        it('draws a top border on every subject group except the first', async () => {
            renderBySubject();
            await screen.findByRole('button', { name: /Subject: 01/ });

            const groupOf = (name: RegExp) =>
                screen.getByRole('button', { name }).parentElement?.parentElement?.parentElement as Element;
            const first = groupOf(/Subject: 01/);
            const second = groupOf(/Subject: 02/);
            expect(emotionRulesFor(first)).not.toContain(DIVIDER_TOP);
            expect(emotionRulesFor(second)).toContain(DIVIDER_TOP);
        });

        it('draws a top border on child file rows of an expanded subject', async () => {
            renderBySubject();
            fireEvent.click(await screen.findByRole('button', { name: /Subject: 01/ }));

            const fileRow = (await screen.findByText('t1.nii.gz')).parentElement?.parentElement
                ?.parentElement as Element;
            expect(emotionRulesFor(fileRow)).toContain(DIVIDER_TOP);
        });

        it('tones an active cohort chip and leaves an inactive one dim and untoned', async () => {
            renderBySubject();

            const hcp = await screen.findByRole('button', { name: 'HCP' });
            const ping = screen.getByRole('button', { name: 'PING' });
            expect(emotionRulesFor(ping)).toContain('color:var(--mui-palette-error-main);');
            expect(emotionRulesFor(ping)).toContain('opacity:1;');

            fireEvent.click(ping);

            expect(ping).toHaveAttribute('aria-pressed', 'false');
            expect(emotionRulesFor(ping)).toContain('opacity:0.5;');
            expect(emotionRulesFor(ping)).not.toContain('color:var(--mui-palette-error-main);');
            expect(emotionRulesFor(hcp)).toContain('color:var(--mui-palette-primary-main);');
        });
    });
});
