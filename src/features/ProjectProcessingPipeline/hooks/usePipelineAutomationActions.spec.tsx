import type { IProjectPipeline } from '@/domains/rule/Pipeline.model';
import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { ReactNode } from 'react';
import { moveRuleInPipeline } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import usePipelineAutomationActions from './usePipelineAutomationActions';

const mocks = vi.hoisted(() => ({
    deleteRule: vi.fn(),
    updatePipelines: vi.fn(),
    enqueueSnackbar: vi.fn(),
    openPipelineModal: vi.fn(),
    closePipelineModal: vi.fn(),
    pipelineModal: { ruleId: 'r1' } as { ruleId: string } | null,
}));

vi.mock('@/domains/rule/useDeleteRuleById', () => ({
    default: () => ({ mutate: mocks.deleteRule, isPending: false }),
}));
vi.mock('@/domains/rule/useUpdateProjectPipelines', () => ({
    default: () => ({ mutate: mocks.updatePipelines, isPending: false }),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: mocks.enqueueSnackbar }) }));
vi.mock('@/app/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => ({
        pipelineModal: mocks.pipelineModal,
        openPipelineModal: mocks.openPipelineModal,
        closePipelineModal: mocks.closePipelineModal,
    }),
}));

const pipeline: IProjectPipeline = {
    type: 'group',
    items: [
        { type: 'rule', ruleId: 'r1' },
        { type: 'rule', ruleId: 'r2' },
    ],
};

function wrapper({ children }: { children: ReactNode }) {
    return (
        <MemoryRouter initialEntries={['/projects/p1']}>
            <Routes>
                <Route path="/projects/:projectId" element={children} />
            </Routes>
        </MemoryRouter>
    );
}

// r1 and r2 sit in a group at item index 1, after the ungrouped rule r0.
const groupedPipeline: IProjectPipeline = {
    type: 'group',
    items: [
        { type: 'rule', ruleId: 'r0' },
        {
            type: 'group',
            name: 'G',
            items: [
                { type: 'rule', ruleId: 'r1' },
                { type: 'rule', ruleId: 'r2' },
            ],
        },
    ],
};

function setup(
    ruleId = 'r1',
    onOpen = vi.fn(),
    options: { pipeline?: IProjectPipeline; groupPipelineItemIndex?: number } = { pipeline }
) {
    const hook = renderHook(
        () =>
            usePipelineAutomationActions({
                ruleId,
                pipeline: options.pipeline,
                groupPipelineItemIndex: options.groupPipelineItemIndex,
                onOpen,
            }),
        { wrapper }
    );
    return { ...hook, onOpen };
}

beforeEach(() => {
    Object.values(mocks).forEach((mock) => typeof mock === 'function' && 'mockReset' in mock && mock.mockReset());
    mocks.pipelineModal = { ruleId: 'r1' };
});

describe('usePipelineAutomationActions', () => {
    it('works out which way an ungrouped rule can move', () => {
        expect(setup('r1').result.current).toMatchObject({ canMoveUp: false, canMoveDown: true });
        expect(setup('r2').result.current).toMatchObject({ canMoveUp: true, canMoveDown: false });
    });

    it('opens the rule and closes the menus when viewing', () => {
        const { result, onOpen } = setup();
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleViewRule());
        expect(onOpen).toHaveBeenCalled();
        expect(result.current.menuAnchor).toBeNull();
    });

    it('opens the edit modal and closes the menus when editing', () => {
        const { result } = setup();
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleEditRule());
        expect(mocks.openPipelineModal).toHaveBeenCalledWith('r1', 'edit');
        expect(result.current.menuAnchor).toBeNull();
    });

    it('saves the reordered pipeline and closes the menus on success', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = setup('r1');
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleReorder('down'));
        expect(mocks.updatePipelines.mock.calls[0][0].projectId).toBe('p1');
        expect(mocks.updatePipelines.mock.calls[0][0].pipeline.items[0].ruleId).toBe('r2');
        expect(result.current.menuAnchor).toBeNull();
    });

    it('shows an error when reordering fails', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onError());
        const { result } = setup('r1');
        act(() => result.current.handleReorder('down'));
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({
            variant: 'error',
            message: 'There was an error reordering the automation',
        });
    });

    it('does not reorder when the rule cannot move that way', () => {
        const { result } = setup('r1');
        act(() => result.current.handleReorder('up'));
        expect(mocks.updatePipelines).not.toHaveBeenCalled();
    });

    it('moves the rule to a group and reports success', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = setup('r1');
        act(() => result.current.handleMoveToGroup({ type: 'ungrouped' }));
        expect(mocks.updatePipelines).toHaveBeenCalled();
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({ variant: 'success', message: 'Automation moved' });
    });

    it('reports an error when moving fails', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onError());
        const { result } = setup('r1');
        act(() => result.current.handleMoveToGroup({ type: 'ungrouped' }));
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({
            variant: 'error',
            message: 'There was an error moving the automation',
        });
    });

    it('opens the delete dialog and closes the menus', () => {
        const { result } = setup();
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleDeleteDialogOpen());
        expect(result.current.deleteDialogOpen).toBe(true);
        expect(result.current.menuAnchor).toBeNull();
    });

    it('deletes the rule, closes the dialog and the open modal for that rule', () => {
        mocks.deleteRule.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = setup('r1');
        act(() => result.current.handleDeleteDialogOpen());
        act(() => result.current.handleDeleteRule());
        expect(mocks.deleteRule.mock.calls[0][0]).toEqual({ ruleId: 'r1', projectId: 'p1' });
        expect(result.current.deleteDialogOpen).toBe(false);
        expect(mocks.closePipelineModal).toHaveBeenCalled();
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({ variant: 'success', message: 'Automation deleted' });
    });

    it('leaves the modal of another rule open after deleting', () => {
        mocks.pipelineModal = { ruleId: 'other' };
        mocks.deleteRule.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = setup('r1');
        act(() => result.current.handleDeleteRule());
        expect(mocks.closePipelineModal).not.toHaveBeenCalled();
    });

    it('reports an error when deleting fails', () => {
        mocks.deleteRule.mockImplementation((_vars, options) => options.onError());
        const { result } = setup('r1');
        act(() => result.current.handleDeleteRule());
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({ variant: 'error', message: 'There was an error' });
    });

    it('reorders a rule inside its group', () => {
        const { result } = setup('r1', vi.fn(), { pipeline: groupedPipeline, groupPipelineItemIndex: 1 });
        expect(result.current).toMatchObject({ canMoveUp: false, canMoveDown: true });
        act(() => result.current.handleReorder('down'));
        const savedGroup = mocks.updatePipelines.mock.calls[0][0].pipeline.items[1];
        expect(savedGroup.items.map((item: { ruleId: string }) => item.ruleId)).toEqual(['r2', 'r1']);
    });

    it('does nothing without a pipeline', () => {
        const { result } = setup('r1', vi.fn(), { pipeline: undefined });
        act(() => result.current.handleReorder('down'));
        act(() => result.current.handleMoveToGroup({ type: 'ungrouped' }));
        expect(mocks.updatePipelines).not.toHaveBeenCalled();
    });

    it('closes both menus together', () => {
        const { result } = setup();
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleMoveMenuOpen(document.createElement('div')));
        act(() => result.current.handleMenusClose());
        expect(result.current.menuAnchor).toBeNull();
        expect(result.current.moveMenuAnchor).toBeNull();
    });

    it('closes only the move menu', () => {
        const { result } = setup();
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleMoveMenuOpen(document.createElement('div')));
        act(() => result.current.handleMoveMenuClose());
        expect(result.current.moveMenuAnchor).toBeNull();
        expect(result.current.menuAnchor).not.toBeNull();
    });

    it('sends the moved pipeline and closes the menus after a move', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = setup('r0', vi.fn(), { pipeline: groupedPipeline });
        act(() => result.current.handleMenuOpen(document.createElement('div')));
        act(() => result.current.handleMoveMenuOpen(document.createElement('div')));
        act(() => result.current.handleMoveToGroup({ type: 'group', itemIndex: 1 }));
        const expected = moveRuleInPipeline(groupedPipeline, 'r0', { type: 'group', itemIndex: 1 });
        expect(expected).not.toEqual(groupedPipeline);
        expect(mocks.updatePipelines.mock.calls[0][0]).toEqual({ projectId: 'p1', pipeline: expected });
        expect(result.current.menuAnchor).toBeNull();
        expect(result.current.moveMenuAnchor).toBeNull();
    });

    it('closes the delete dialog without deleting', () => {
        const { result } = setup();
        act(() => result.current.handleDeleteDialogOpen());
        act(() => result.current.handleDeleteDialogClose());
        expect(result.current.deleteDialogOpen).toBe(false);
        expect(mocks.deleteRule).not.toHaveBeenCalled();
    });
});
