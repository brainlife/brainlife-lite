import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import UserProjectsSelector from './UserProjectsSelector';

const get = vi.hoisted(() => vi.fn());
vi.mock('@/app/axios.config', () => ({ default: { get } }));

it('skips projects with missing names and keeps the other projects searchable and selectable', async () => {
    const membership = { user_id: 'u1', admins: [], members: [], guests: [] };
    const target = { ...membership, _id: 'p1', name: 'Brain Atlas' };
    get.mockResolvedValue({
        data: {
            projects: [
                { ...membership, _id: 'missing' },
                { ...membership, _id: 'null', name: null },
                { ...membership, _id: 'source', name: 'Source' },
                { ...membership, _id: 'p2', name: 'Connectome' },
                target,
            ],
        },
    });
    const onSelectProject = vi.fn();
    render(
        <QueryClientProvider client={new QueryClient()}>
            <UserProjectsSelector
                userId="u1"
                omitProjectFromOptions="source"
                selectedProject={undefined}
                onSelectProject={onSelectProject}
            />
        </QueryClientProvider>
    );

    expect(await screen.findAllByRole('button')).toHaveLength(2);
    expect(screen.queryByRole('button', { name: 'Source' })).toBeNull();
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ATLAS' } });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(screen.getByRole('button', { name: 'Brain Atlas' }));
    expect(onSelectProject).toHaveBeenCalledWith(target);
});
