import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectDataS3 from './ProjectDataS3';

const { enqueueSnackbar, getS3Files } = vi.hoisted(() => ({ enqueueSnackbar: vi.fn(), getS3Files: vi.fn() }));

vi.mock('notistack', () => ({
    useSnackbar: () => ({ enqueueSnackbar }),
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => ({ data: undefined }),
}));

vi.mock('@/domains/project/projectQueries', () => ({
    projectQueries: { detail: () => ({}) },
}));

vi.mock('@/domains/taskFile/useGetS3Files', () => ({
    default: () => ({ mutateAsync: getS3Files, isPending: false }),
}));

vi.mock('@/domains/taskFile/useDownloadMultipleFiles', () => ({
    default: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock('@/domains/taskFile/useDownloadSingleFile', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('./components/FilesTableS3', () => ({
    default: ({ s3Items }: { s3Items: { name: string }[] }) => (
        <ul>
            {s3Items.map((item) => (
                <li key={item.name}>{item.name}</li>
            ))}
        </ul>
    ),
}));
vi.mock('./components/MapS3DataToDatatypeDialog', () => ({ default: () => null }));
vi.mock('@/domains/project/S3ProjectDataViewSwitch', () => ({ default: () => null }));
vi.mock('./components/S3SelectionReferences', () => ({ default: () => null }));
vi.mock('@/ui/Breadcrumbs', () => ({ default: () => null }));

function renderPage() {
    return render(
        <MemoryRouter initialEntries={['/projects/p1/data']}>
            <Routes>
                <Route path="/projects/:projectId/data" element={<ProjectDataS3 />} />
            </Routes>
        </MemoryRouter>
    );
}

describe('ProjectDataS3 file listing', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    it('tells the user when the file list cannot be loaded', async () => {
        getS3Files.mockRejectedValue(new Error('network down'));

        renderPage();

        await waitFor(() =>
            expect(enqueueSnackbar).toHaveBeenCalledWith('Error loading files', {
                variant: 'error',
                key: 'load-files-error',
                preventDuplicate: true,
            })
        );
    });

    it('stays quiet when the file list loads', async () => {
        getS3Files.mockResolvedValue({
            folders: [],
            objects: [{ Name: 'scan.nii.gz', Key: 'scan.nii.gz', Size: 1, LastModified: '2024-01-01' }],
            nextContinuationToken: null,
        });

        renderPage();

        expect(await screen.findByText('scan.nii.gz')).toBeInTheDocument();
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });
});
