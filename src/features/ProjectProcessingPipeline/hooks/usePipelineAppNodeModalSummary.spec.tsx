import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import usePipelineAppNodeModalSummary from './usePipelineAppNodeModalSummary';

const mocks = vi.hoisted(() => ({
    enqueueSnackbar: vi.fn(),
    closePipelineModal: vi.fn(),
    goToProcesses: vi.fn(),
    updatePipelines: vi.fn(),
    deleteRule: vi.fn(),
    queryData: {} as Record<string, unknown>,
}));

vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: mocks.enqueueSnackbar }) }));
vi.mock('react-router-dom', () => ({ useParams: () => ({ projectId: 'project-1' }) }));
vi.mock('@/app/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => ({
        closePipelineModal: mocks.closePipelineModal,
        goToProcesses: mocks.goToProcesses,
    }),
}));
vi.mock('@tanstack/react-query', () => ({
    useQuery: (options: { queryKey: string[] }) => ({
        data: mocks.queryData[options.queryKey.join('/')],
        isLoading: false,
    }),
}));
vi.mock('@/domains/rule/ruleQueries', () => ({ ruleQueries: { detail: () => ({ queryKey: ['rule'] }) } }));
vi.mock('@/domains/project/projectQueries', () => ({ projectQueries: { detail: () => ({ queryKey: ['project'] }) } }));
vi.mock('@/domains/rule/useGetRuleLog', () => ({
    default: () => ({ data: undefined, isLoading: false, isError: false }),
}));
vi.mock('@/domains/rule/useDeleteRuleById', () => ({
    default: () => ({ mutate: mocks.deleteRule, isPending: false }),
}));
vi.mock('@/domains/rule/useUpdateProjectPipelines', () => ({
    default: () => ({ mutate: mocks.updatePipelines, isPending: false }),
}));

const pipelines = {
    items: [
        { type: 'rule', ruleId: 'free' },
        { type: 'group', id: 'g1', name: 'Group one', items: [{ type: 'rule', ruleId: 'rule-1' }] },
    ],
};

beforeEach(() => {
    vi.clearAllMocks();
    mocks.queryData.rule = { _id: 'rule-1', project: 'project-1', app: { github: 'org/app' } };
    mocks.queryData.project = { pipelines };
});

describe('usePipelineAppNodeModalSummary', () => {
    it('derives the group options and the group holding the rule', () => {
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        expect(result.current.pipelineGroupOptions).toEqual([{ itemIndex: 1, id: 'g1', name: 'Group one' }]);
        expect(result.current.currentGroupId).toBe('g1');
        expect(result.current.activeTab).toBe('waiting');
        expect(result.current.tabCounts).toEqual({ waiting: 0, attention: 0, processing: 0, complete: 0 });
    });

    it('opens the processes page filtered to the rule app', () => {
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        act(() => result.current.handleProcessesOpen({ selectedInstance: 'task-1' }));

        expect(mocks.goToProcesses).toHaveBeenCalledWith({
            filters: { app: 'org/app' },
            selectedInstance: 'task-1',
        });
    });

    it('moves the rule to an ungrouped spot and closes the menu on success', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));
        act(() => result.current.setMoveMenuAnchor(document.createElement('button')));

        act(() => result.current.handleMoveToGroup({ type: 'ungrouped' }));

        expect(mocks.updatePipelines).toHaveBeenCalledWith(
            expect.objectContaining({ projectId: 'project-1', pipeline: expect.any(Object) }),
            expect.any(Object)
        );
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({ variant: 'success', message: 'Automation moved' });
        expect(result.current.moveMenuAnchor).toBeNull();
    });

    it('shows an error when the move fails', () => {
        mocks.updatePipelines.mockImplementation((_vars, options) => options.onError());
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        act(() => result.current.handleMoveToGroup({ type: 'ungrouped' }));

        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({
            variant: 'error',
            message: 'There was an error moving the automation',
        });
    });

    it('deletes the rule, closes the dialog and the modal on success', () => {
        mocks.deleteRule.mockImplementation((_vars, options) => options.onSuccess());
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));
        act(() => result.current.setDeleteDialogOpen(true));

        act(() => result.current.handleDeleteConfirm());

        expect(mocks.deleteRule).toHaveBeenCalledWith({ ruleId: 'rule-1', projectId: 'project-1' }, expect.any(Object));
        expect(mocks.closePipelineModal).toHaveBeenCalled();
        expect(result.current.deleteDialogOpen).toBe(false);
    });
});
