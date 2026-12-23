import { render, screen } from '@testing-library/react';
import type { Node } from 'reactflow';
import { describe, expect, it, vi } from 'vitest';
import {
    PROCESS_EDITOR_APP_NODE_TYPE,
    PROCESS_EDITOR_DATA_NODE_TYPE,
} from '@/domains/instance/useProcessEditorGraph.defs';
import ProcessEditorNodeModal from './ProcessEditorNodeModal';

vi.mock('@/app/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => ({ processEditorNodeId: 'node-1' }),
}));
vi.mock('./ProcessEditorNodeModalApp', () => ({ default: () => <div>app details</div> }));
vi.mock('./ProcessEditorNodeModalData', () => ({ default: () => <div>data details</div> }));

const renderModal = (nodes: Partial<Node>[]) =>
    render(<ProcessEditorNodeModal isOpen onClose={vi.fn()} nodes={nodes as Node[]} tasksById={new Map()} />);

describe('ProcessEditorNodeModal', () => {
    it('shows skeletons until the selected node is found', () => {
        renderModal([{ id: 'node-2', type: PROCESS_EDITOR_APP_NODE_TYPE, data: {} }]);
        expect(document.querySelectorAll('.MuiSkeleton-root')).toHaveLength(2);
        expect(screen.queryByText('app details')).not.toBeInTheDocument();
    });

    it.each([
        ['app', PROCESS_EDITOR_APP_NODE_TYPE, {}, 'app details'],
        ['data', PROCESS_EDITOR_DATA_NODE_TYPE, {}, 'data details'],
        ['unknown', 'other', {}, 'Could not load this node'],
        ['app without data', PROCESS_EDITOR_APP_NODE_TYPE, undefined, 'Could not load this node'],
        ['data without data', PROCESS_EDITOR_DATA_NODE_TYPE, undefined, 'Could not load this node'],
    ])('shows the right content for a node of type: %s', (_name, type, data, text) => {
        renderModal([{ id: 'node-1', type, data }]);
        expect(screen.getByText(text)).toBeInTheDocument();
    });
});
