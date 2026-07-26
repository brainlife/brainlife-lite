import axiosInstance from '@/axios.config';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PublicationPathTree from './PublicationPathTree';

vi.mock('@/axios.config', () => ({
    default: {
        get: vi.fn(),
        post: vi.fn(),
    },
}));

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
        const prefix = config?.params?.prefix as keyof typeof levels;
        return { data: levels[prefix] } as never;
    });
}

describe('PublicationPathTree subject view', () => {
    beforeEach(() => {
        vi.clearAllMocks();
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

        expect(await screen.findByText('CSD')).toHaveClass('pub2-path-browser-datatype--diffusion');
        expect(screen.getByText('PEAKS')).toHaveClass('pub2-path-browser-datatype--diffusion');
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
});
