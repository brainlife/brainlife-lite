import type { IProject } from '@/domains/project/Project.model';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import CardLatestRuns from './CardLatestRuns';

const useDashboardLatestRuns = vi.hoisted(() => vi.fn());
vi.mock('./useDashboardLatestRuns', () => ({ default: useDashboardLatestRuns }));

const project = { _id: 'p1', name: 'Diffusion study' } as IProject;
const run = { id: 'run', appName: 'Tractography', status: 'finished', ended: '2026-01-01', resourceName: 'Cluster' };

function setup(state: { latest: object[]; isLoading: boolean }, scoped = false) {
    useDashboardLatestRuns.mockReturnValue(state);
    render(<CardLatestRuns userId="viewer" scope={scoped ? { project } : undefined} />, { wrapper: MemoryRouter });
}

it('shows neither runs nor the empty text while loading', () => {
    setup({ latest: [], isLoading: true });
    expect(screen.queryByText('No runs ended in the last 60 days.')).not.toBeInTheDocument();
    expect(screen.queryByText('Ended')).not.toBeInTheDocument();
});

it('shows the empty text without runs', () => {
    setup({ latest: [], isLoading: false });
    expect(screen.getByText('No runs ended in the last 60 days.')).toBeInTheDocument();
});

it('links each run to its project', () => {
    setup({ latest: [{ ...run, project }], isLoading: false });
    expect(screen.getByRole('link', { name: 'Diffusion study' })).toHaveAttribute(
        'href',
        '/projects/p1/processing/processes'
    );
    expect(screen.queryByText('Cluster')).not.toBeInTheDocument();
});

it('shows the resource instead of the project in one project, with a dash when it has no name', () => {
    setup(
        {
            latest: [
                { ...run, project },
                { ...run, id: 'unnamed', resourceName: undefined },
            ],
            isLoading: false,
        },
        true
    );
    expect(screen.getByText('Cluster')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByText('Diffusion study')).not.toBeInTheDocument();
});

it('leaves the project cell empty for a run without a project', () => {
    setup({ latest: [run], isLoading: false });
    expect(screen.getByText('Tractography')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.queryByText('Cluster')).not.toBeInTheDocument();
});
