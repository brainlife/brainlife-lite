import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import CardMyResources from './CardMyResources';

const useDashboardManagedResources = vi.hoisted(() => vi.fn());
vi.mock('./useDashboardManagedResources', () => ({ default: useDashboardManagedResources }));

const resources = [{ resource: { _id: 'r1', name: 'Cluster', status: 'ok' }, jobs: 7, running: 2, trend: [] }];

function setup(state: { resources: object[]; isLoading: boolean }) {
    useDashboardManagedResources.mockReturnValue(state);
    render(<CardMyResources userId="viewer" />, { wrapper: MemoryRouter });
}

it('shows neither rows nor the empty text while loading', () => {
    setup({ resources: [], isLoading: true });
    expect(screen.queryByText("You don't own or administer any resources.")).not.toBeInTheDocument();
    expect(screen.queryByText('Running')).not.toBeInTheDocument();
});

it('shows the empty text without resources', () => {
    setup({ resources: [], isLoading: false });
    expect(screen.getByText("You don't own or administer any resources.")).toBeInTheDocument();
});

it('lists resources with their jobs', () => {
    setup({ resources, isLoading: false });
    expect(screen.getByRole('link', { name: 'Cluster' })).toHaveAttribute('href', '/resources/r1');
    expect(screen.getByText('7')).toBeInTheDocument();
});
