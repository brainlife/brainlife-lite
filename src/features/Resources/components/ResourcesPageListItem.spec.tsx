import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import ResourcesPageListItem from './ResourcesPageListItem';

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => ({ data: undefined, isLoading: false }),
}));
vi.mock('@/domains/user/AvatarGroup', () => ({ default: () => null }));

it.each([
    { active: false, status: 'failed', label: 'Inactive' },
    { active: true, status: 'failed', label: 'Failed' },
    { active: true, status: 'ok', label: 'Healthy' },
    { active: true, status: 'removed', label: 'Unknown' },
    { active: true, status: undefined, label: 'Unknown' },
])('labels a resource with active $active and status $status as $label', ({ active, status, label }) => {
    const resource = { _id: 'r', name: 'Cluster', active, status };
    render(
        <ResourcesPageListItem resource={resource as never} users={[]} isLoadingUsers={false} isUsersError={false} />,
        { wrapper: MemoryRouter }
    );
    const labels = ['Inactive', 'Failed', 'Healthy', 'Unknown'];
    expect(labels.filter((text) => screen.queryByText(text))).toEqual([label]);
});
