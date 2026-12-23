import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProjectProcessing from './ProjectProcessing';

const fetchCount = vi.hoisted(() => vi.fn());

vi.mock('@/domains/dataset/datasetQueries', () => ({
    datasetQueries: { project: { count: () => ({ queryKey: ['count'], queryFn: fetchCount }) } },
}));
vi.mock('@/domains/project/projectQueries', () => ({
    projectQueries: { detail: () => ({ queryKey: ['project'], queryFn: async () => ({ _id: 'project-1' }) }) },
}));

const renderPage = () =>
    render(
        <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
            <MemoryRouter initialEntries={['/projects/project-1/process/summary']}>
                <Routes>
                    <Route path="/projects/:projectId/process" element={<ProjectProcessing />}>
                        <Route path="summary" element={<div>summary page</div>} />
                    </Route>
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );

describe('ProjectProcessing', () => {
    it('shows a spinner while the datasets are counted', () => {
        fetchCount.mockReturnValue(new Promise(() => {}));
        renderPage();
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText('summary page')).not.toBeInTheDocument();
    });

    it('points to the data page when the project has no datasets', async () => {
        fetchCount.mockResolvedValue({ count: 0 });
        renderPage();
        expect(await screen.findByRole('link', { name: 'go to Data' })).toHaveAttribute(
            'href',
            '/projects/project-1/data'
        );
        expect(screen.queryByText('summary page')).not.toBeInTheDocument();
    });

    it('shows the current view when the project has datasets', async () => {
        fetchCount.mockResolvedValue({ count: 3 });
        renderPage();
        expect(await screen.findByText('summary page')).toBeInTheDocument();
    });

    it('shows the current view when the count fails to load', async () => {
        fetchCount.mockRejectedValue(new Error('offline'));
        renderPage();
        expect(await screen.findByText('summary page')).toBeInTheDocument();
    });
});
