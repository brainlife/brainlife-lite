import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import CardProjects from './CardProjects';

const dashboard = vi.hoisted(() => ({ value: {} as object }));
vi.mock('@/domains/project/useDashboardProjects', () => ({ default: () => dashboard.value }));

const EMPTY = 'You are not a member of any project yet.';

it.each([
    { state: 'neither while loading', isLoading: true, projects: [], shown: [] },
    { state: 'the empty text', isLoading: false, projects: [], shown: [EMPTY] },
    { state: 'the projects', isLoading: false, projects: [{ _id: 'p', name: 'Aging' }], shown: ['Aging'] },
])('shows $state', ({ isLoading, projects, shown }) => {
    dashboard.value = { projects, isLoading };
    render(<CardProjects userId="u" />, { wrapper: MemoryRouter });
    expect([EMPTY, 'Aging'].filter((text) => screen.queryByText(text))).toEqual(shown);
});
