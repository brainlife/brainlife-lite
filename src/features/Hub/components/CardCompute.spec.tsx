import type { IProject } from '@/domains/project/Project.model';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import CardCompute from './CardCompute';

vi.mock('../hooks/useDashboardResources', () => ({
    default: () => ({ totals: [], resourcesById: new Map(), trends: new Map(), isLoading: false, isReady: true }),
}));

describe('CardCompute', () => {
    it('links to the user resources on the Hub', () => {
        render(
            <MemoryRouter>
                <CardCompute userId="viewer" />
            </MemoryRouter>
        );

        expect(screen.getByRole('link', { name: 'Resources' })).toHaveAttribute('href', '/resources?scope=mine');
    });

    it('hides the Resources link when scoped to a project', () => {
        render(
            <MemoryRouter>
                <CardCompute userId="viewer" scope={{ project: { _id: 'p1' } as IProject }} />
            </MemoryRouter>
        );

        expect(screen.queryByRole('link', { name: 'Resources' })).not.toBeInTheDocument();
    });
});
