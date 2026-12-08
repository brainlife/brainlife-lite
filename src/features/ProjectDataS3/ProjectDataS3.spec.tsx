import { render, waitFor } from '@testing-library/react';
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

vi.mock('@/hooks/projectQueries', () => ({
    projectQueries: { detail: () => ({}) },
}));

vi.mock('@/features/ProjectDataS3/hooks/useGetS3Files', () => ({
    default: () => ({ mutateAsync: getS3Files, isPending: false }),
}));

vi.mock('./hooks/useDownloadMultipleFiles', () => ({
    default: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock('./hooks/useDownloadSingleFile', () => ({
    default: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('./components/FilesTableS3', () => ({ default: () => null }));
vi.mock('./components/MapS3DataToDatatypeDialog', () => ({ default: () => null }));
vi.mock('./components/S3ProjectDataViewSwitch', () => ({ default: () => null }));
vi.mock('./components/S3SelectionReferences', () => ({ default: () => null }));
vi.mock('@/components/Breadcrumbs', () => ({ default: () => null }));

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

        await waitFor(() => expect(enqueueSnackbar).toHaveBeenCalledWith('Error loading files', { variant: 'error' }));
    });

    it('stays quiet when the file list loads', async () => {
        getS3Files.mockResolvedValue({ folders: [], objects: [], nextContinuationToken: null });

        renderPage();

        await waitFor(() => expect(getS3Files).toHaveBeenCalled());
        expect(enqueueSnackbar).not.toHaveBeenCalled();
    });
});
