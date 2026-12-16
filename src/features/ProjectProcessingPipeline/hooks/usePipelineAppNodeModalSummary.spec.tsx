import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { moveRuleInPipeline } from '@/domains/rule/useUpdateProjectPipelines.helpers';
import usePipelineAppNodeModalSummary from './usePipelineAppNodeModalSummary';

const mocks = vi.hoisted(() => ({
    enqueueSnackbar: vi.fn(),
    closePipelineModal: vi.fn(),
    goToProcesses: vi.fn(),
    updatePipelines: vi.fn(),
    deleteRule: vi.fn(),
    queryData: {} as Record<string, unknown>,
    loading: {} as Record<string, boolean>,
    ruleLog: undefined as unknown,
    ruleLogIsLoading: false,
}));

vi.mock('uuid', () => ({ v4: () => 'fixed-id' }));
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
        isLoading: !!mocks.loading[options.queryKey.join('/')],
    }),
}));
vi.mock('@/domains/rule/ruleQueries', () => ({ ruleQueries: { detail: () => ({ queryKey: ['rule'] }) } }));
vi.mock('@/domains/project/projectQueries', () => ({ projectQueries: { detail: () => ({ queryKey: ['project'] }) } }));
vi.mock('@/domains/rule/useGetRuleLog', () => ({
    default: () => ({ data: mocks.ruleLog, isLoading: mocks.ruleLogIsLoading, isError: false }),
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
    mocks.loading = {};
    mocks.ruleLog = undefined;
    mocks.ruleLogIsLoading = false;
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

    it('counts each log state in its own tab', () => {
        mocks.ruleLog = {
            groups: {
                w1: { state: 'waiting' },
                a1: { state: 'ambiguous' },
                f1: { state: 'processing', taskStatus: 'failed' },
                p1: { state: 'processing', taskStatus: 'running' },
                p2: { state: 'submitted', taskStatus: 'requested' },
                p3: { state: 'processing', taskStatus: 'running_sync' },
                c1: { state: 'archived' },
                c2: { state: 'processing', taskStatus: 'finished' },
                c3: { state: 'archived' },
                c4: { state: 'archived' },
            },
        };
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        expect(result.current.tabCounts).toEqual({ waiting: 1, attention: 2, processing: 3, complete: 4 });
    });

    it('moves the rule using the pipeline built by moveRuleInPipeline', () => {
        const target = { type: 'ungrouped' } as const;
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        act(() => result.current.handleMoveToGroup(target));

        expect(mocks.updatePipelines).toHaveBeenCalledWith(
            { projectId: 'project-1', pipeline: moveRuleInPipeline(pipelines as never, 'rule-1', target) },
            expect.any(Object)
        );
        expect(mocks.updatePipelines.mock.calls[0][0].pipeline).not.toBe(pipelines);
        expect(mocks.updatePipelines.mock.calls[0][0].pipeline).not.toEqual(pipelines);
    });

    it('does not open the processes page without a rule', () => {
        mocks.queryData.rule = undefined;
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        act(() => result.current.handleProcessesOpen());

        expect(mocks.goToProcesses).not.toHaveBeenCalled();
    });

    it('does not move without a project pipeline or a rule id', () => {
        mocks.queryData.project = {};
        const noPipelines = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));
        act(() => noPipelines.result.current.handleMoveToGroup({ type: 'ungrouped' }));
        mocks.queryData.project = { pipelines };
        const noRuleId = renderHook(() => usePipelineAppNodeModalSummary(undefined));
        act(() => noRuleId.result.current.handleMoveToGroup({ type: 'ungrouped' }));

        expect(mocks.updatePipelines).not.toHaveBeenCalled();
    });

    it('does not delete a rule that has no id', () => {
        mocks.queryData.rule = { project: 'project-1' };
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));

        act(() => result.current.handleDeleteConfirm());

        expect(mocks.deleteRule).not.toHaveBeenCalled();
    });

    it('shows snackbars for a deleted rule and a failed delete', () => {
        mocks.deleteRule.mockImplementationOnce((_vars, options) => options.onSuccess());
        const { result } = renderHook(() => usePipelineAppNodeModalSummary('rule-1'));
        act(() => result.current.handleDeleteConfirm());
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({ variant: 'success', message: 'Automation deleted' });

        mocks.deleteRule.mockImplementationOnce((_vars, options) => options.onError());
        act(() => result.current.handleDeleteConfirm());
        expect(mocks.enqueueSnackbar).toHaveBeenCalledWith({ variant: 'error', message: 'There was an error' });
    });

    it('is loading when only the rule log or only the rule is loading', () => {
        mocks.ruleLogIsLoading = true;
        expect(renderHook(() => usePipelineAppNodeModalSummary('rule-1')).result.current.isLoading).toBe(true);

        mocks.ruleLogIsLoading = false;
        mocks.loading.rule = true;
        expect(renderHook(() => usePipelineAppNodeModalSummary('rule-1')).result.current.isLoading).toBe(true);

        mocks.loading = {};
        expect(renderHook(() => usePipelineAppNodeModalSummary('rule-1')).result.current.isLoading).toBe(false);
    });
});
