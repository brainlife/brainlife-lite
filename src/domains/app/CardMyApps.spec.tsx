import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import CardMyApps from './CardMyApps';

const useDashboardApps = vi.hoisted(() => vi.fn());
vi.mock('./useDashboardApps', () => ({ default: useDashboardApps, APPS_WITH_USAGE: 5 }));

const row = { key: 'a1', appId: 'a1', name: 'Tractography', months: [], count: 12, successRate: 90 };

function setup(state: { rows: object[]; isLoading: boolean }) {
    useDashboardApps.mockReturnValue(state);
    render(<CardMyApps userId="viewer" />, { wrapper: MemoryRouter });
}

it('shows neither rows nor the empty text while loading', () => {
    setup({ rows: [], isLoading: true });
    expect(screen.queryByText("You don't maintain any apps.")).not.toBeInTheDocument();
    expect(screen.queryByText('12 months')).not.toBeInTheDocument();
});

it('shows the empty text without apps', () => {
    setup({ rows: [], isLoading: false });
    expect(screen.getByText("You don't maintain any apps.")).toBeInTheDocument();
});

it('lists apps with their usage', () => {
    setup({ rows: [row], isLoading: false });
    expect(screen.getByRole('link', { name: 'Tractography' })).toHaveAttribute('href', '/apps/a1');
    expect(screen.getByText('90%')).toBeInTheDocument();
});
