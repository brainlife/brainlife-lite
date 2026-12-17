import type { PipelineGraph, PipelineGraphGroup } from '@/domains/pipeline/PipelineGraph.model';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it, vi } from 'vitest';
import PipelineAutomationsList from './PipelineAutomationsList';

vi.mock('@/app/axios.config', () => ({ default: { get: vi.fn(() => new Promise(() => {})) } }));
vi.mock('reactflow', () => ({ useReactFlow: () => ({ getNode: vi.fn(), setCenter: vi.fn() }) }));
vi.mock('@/app/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => ({ pipelineModal: null, openPipelineModal: vi.fn() }),
}));
vi.mock('./PipelineAutomationsListGroup', () => ({
    default: ({
        group,
        onEditGroup,
    }: {
        group: PipelineGraphGroup;
        onEditGroup: (group: PipelineGraphGroup) => void;
    }) => <button onClick={() => onEditGroup(group)}>Edit {group.name}</button>,
}));

const groupA: PipelineGraphGroup = { id: 'group-a', name: 'Group A', ruleIds: [], pipelineItemIndex: 0 };
const groupB: PipelineGraphGroup = { id: 'group-b', name: 'Group B', ruleIds: [], pipelineItemIndex: 1 };
const graph: PipelineGraph = {
    nodes: [],
    edges: [],
    groups: [groupA, groupB],
    listEntries: [
        { type: 'group', group: groupA },
        { type: 'group', group: groupB },
    ],
};

function renderList() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
        <QueryClientProvider client={client}>
            <MemoryRouter>
                <PipelineAutomationsList
                    graph={graph}
                    graphViewSettings={{ showInactiveAutomations: true }}
                    toggleGroupExpanded={vi.fn()}
                />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

it('starts the edit dialog fresh when a different group is edited', () => {
    renderList();

    fireEvent.click(screen.getByText('Edit Group A'));
    const nameField = screen.getByLabelText('Group name');
    expect(nameField).toHaveValue('Group A');
    fireEvent.change(nameField, { target: { value: 'Unsaved name' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete group' }));
    expect(screen.getByText('Delete automation group')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Edit Group B'));

    expect(screen.getByLabelText('Group name')).toHaveValue('Group B');
    expect(screen.queryByText('Delete automation group')).not.toBeInTheDocument();
});
