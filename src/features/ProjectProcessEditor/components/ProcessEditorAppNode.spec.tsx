import { render, screen } from '@testing-library/react';
import type { NodeProps } from 'reactflow';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IProcessEditorAppNodeData } from '@/domains/instance/ProcessGraph.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import ProcessEditorAppNode from './ProcessEditorAppNode';

const appQuery = vi.hoisted(() => ({ current: {} }));

vi.mock('@tanstack/react-query', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@tanstack/react-query')>()),
    useQuery: () => appQuery.current,
}));
vi.mock('reactflow', () => ({ useUpdateNodeInternals: () => vi.fn() }));
vi.mock('./ProcessEditorNodeHandles', () => ({
    default: ({ borderColor }: { borderColor: string }) => <div data-testid="handles">{borderColor}</div>,
}));
vi.mock('@/composites/PipelineAppNodeIO', () => ({ default: () => null }));

const renderNode = (selected: boolean, status?: ETaskStatus) =>
    render(
        <ProcessEditorAppNode
            {...({
                id: 'node-1',
                selected,
                data: { appId: 'app-1', task: { status } },
            } as unknown as NodeProps<IProcessEditorAppNodeData>)}
        />
    );

describe('ProcessEditorAppNode', () => {
    beforeEach(() => {
        appQuery.current = { data: { name: 'Tracking' }, isLoading: false, isError: false };
    });

    it('shows the app and its status, with handles that follow the selection', () => {
        const { unmount } = renderNode(false, ETaskStatus.FINISHED);
        expect(screen.getByText('Tracking')).toBeInTheDocument();
        expect(screen.getByText('finished')).toBeInTheDocument();
        expect(screen.getByTestId('handles')).toHaveTextContent('#1a1a1a');
        unmount();

        renderNode(true);
        expect(screen.getByText('unknown')).toBeInTheDocument();
        expect(screen.getByTestId('handles')).toHaveTextContent('#0d47a1');
    });

    it('shows a skeleton and gray handles while the app loads', () => {
        appQuery.current = { data: undefined, isLoading: true, isError: false };
        const { container } = renderNode(true);
        expect(container.querySelector('.MuiSkeleton-root')).not.toBeNull();
        expect(screen.queryByText('App')).not.toBeInTheDocument();
        expect(screen.getByTestId('handles')).toHaveTextContent('lightgray');
    });

    it('shows the error and gray handles when the app fails to load', () => {
        appQuery.current = { data: undefined, isLoading: false, isError: true };
        renderNode(true);
        expect(screen.getByText('Failed to load')).toBeInTheDocument();
        expect(screen.getByTestId('handles')).toHaveTextContent('lightgray');
    });
});
