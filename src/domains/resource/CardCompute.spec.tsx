import type { IProject } from '@/domains/project/Project.model';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import CardCompute from './CardCompute';

const noResources = { totals: [], resourcesById: new Map(), trends: new Map(), isLoading: false, isReady: true };
const resourcesState = vi.hoisted(() => ({ value: {} as object }));
vi.mock('./useDashboardResources', () => ({ default: () => resourcesState.value }));

describe('CardCompute', () => {
    beforeEach(() => {
        resourcesState.value = noResources;
    });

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

    it.each([
        ['nothing while loading', true, false],
        ['the empty text without usage', false, true],
    ])('shows %s', (_, isLoading, showsEmptyText) => {
        resourcesState.value = { ...noResources, isLoading };
        render(<CardCompute userId="viewer" />, { wrapper: MemoryRouter });
        expect(!!screen.queryByText('Your projects have not run anything yet.')).toBe(showsEmptyText);
        expect(screen.queryByText('Hours')).not.toBeInTheDocument();
    });

    it("labels each resource's health", () => {
        resourcesState.value = {
            ...noResources,
            totals: ['up', 'down', 'gone'].map((resourceId) => ({ resourceId, name: resourceId, hours: 1 })),
            resourcesById: new Map([
                ['up', { status: 'ok' }],
                ['down', { status: 'failed' }],
            ]),
        };
        render(<CardCompute userId="viewer" />, { wrapper: MemoryRouter });
        const healthOf = (name: string) =>
            screen.getByRole('link', { name }).previousElementSibling?.getAttribute('aria-label');
        expect(['up', 'down', 'gone'].map(healthOf)).toEqual(['Healthy', 'Status: failed', 'Unknown']);
    });
});
