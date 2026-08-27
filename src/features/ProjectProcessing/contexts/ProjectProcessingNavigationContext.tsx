import {
    buildPipelinePath,
    buildProcessesPath,
    buildProcessEditorPath,
    buildProcessPlaygroundPath,
    buildSummaryPath,
    parseProcessingViewFromPathname,
    PIPELINE_MODAL_PARAM_KEYS,
    PipelineModalSelection,
    pipelineModalSelectionToSearchParams,
    processesSidePanelInstanceToSearchParams,
    processesSelectedTaskIdsToSearchParams,
    processesTableFiltersStateToSearchParams,
    ProcessingPipelineModalView,
    ProcessingView,
    searchParamsToPipelineModalSelection,
    searchParamsToProcessesSelectedTaskIds,
    searchParamsToProcessesSidePanelInstance,
    searchParamsToProcessesTableFiltersState,
    searchParamsToProcessEditorNodeId,
    PROCESSES_SIDE_PANEL_INSTANCE_PARAM,
    PROCESSES_SELECTED_TASK_IDS_PARAM,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { ProcessesTableFiltersState } from '@/features/ProjectProcessingProcesses/processesTable.types';
import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';

export type {
    PipelineModalSelection,
    ProcessingPipelineModalView as PipelineModalView,
    ProcessingView,
    ProjectProcessingSearchOptions,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';

export interface ProjectProcessingNavigationContextValue {
    currentView: ProcessingView;
    pipelineModal: PipelineModalSelection | null;
    processesFilters: ProcessesTableFiltersState;
    processesSidePanelInstance: string | null;
    processesSelectedTaskIds: string[];
    processEditorNodeId: string | null;

    openPipelineModal: (ruleId: string, view?: ProcessingPipelineModalView) => void;
    setPipelineModalView: (view: ProcessingPipelineModalView) => void;
    closePipelineModal: () => void;

    updateProcessesFilter: (updates: Partial<ProcessesTableFiltersState>) => void;
    clearProcessesFilters: () => void;

    openProcessesSidePanel: (instanceId: string, selectedTaskIds?: string[]) => void;
    closeProcessesSidePanel: () => void;
    toggleProcessesSidePanel: (instanceId: string) => void;
    toggleProcessesSelectedTask: (taskId: string, selected: boolean) => void;

    goToSummary: () => void;
    goToPipeline: (options?: { ruleId?: string; view?: ProcessingPipelineModalView }) => void;
    goToProcesses: (options?: {
        filters?: ProcessesTableFiltersState;
        selectedInstance?: string | null;
        selectedTaskIds?: string[];
    }) => void;
    goToProcessPlayground: (instanceId: string) => void;
    goToProcessEditor: (instanceId: string, node?: { id: string }) => void;
}

const ProjectProcessingNavigationContext = createContext<ProjectProcessingNavigationContextValue | null>(null);

export function ProjectProcessingNavigationProvider({ children }: PropsWithChildren) {
    const { projectId } = useParams<{ projectId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const currentView = useMemo(() => parseProcessingViewFromPathname(pathname), [pathname]);
    const pipelineModal = useMemo(() => searchParamsToPipelineModalSelection(searchParams), [searchParams]);
    const processesFilters = useMemo(() => searchParamsToProcessesTableFiltersState(searchParams), [searchParams]);
    const processesSidePanelInstance = useMemo(
        () => searchParamsToProcessesSidePanelInstance(searchParams),
        [searchParams]
    );
    const processesSelectedTaskIds = useMemo(
        () => searchParamsToProcessesSelectedTaskIds(searchParams),
        [searchParams]
    );
    const processEditorNodeId = useMemo(() => searchParamsToProcessEditorNodeId(searchParams), [searchParams]);

    /** Pipeline modal related handlers */

    const openPipelineModal = useCallback(
        (ruleId: string, view: ProcessingPipelineModalView = 'summary') => {
            setSearchParams((prev) => {
                if (prev.get('ruleId') === ruleId && prev.get('view') === view) return prev;
                return pipelineModalSelectionToSearchParams(prev, { ruleId, view });
            });
        },
        [setSearchParams]
    );

    const setPipelineModalView = useCallback(
        (view: ProcessingPipelineModalView) => {
            setSearchParams((prev) => {
                const ruleId = prev.get('ruleId');
                if (!ruleId || prev.get('view') === view) return prev;
                return pipelineModalSelectionToSearchParams(prev, { ruleId, view });
            });
        },
        [setSearchParams]
    );

    const closePipelineModal = useCallback(() => {
        setSearchParams(
            (prev) => {
                const hasPipelineModalParams = PIPELINE_MODAL_PARAM_KEYS.some((key) => prev.has(key));
                if (!hasPipelineModalParams) return prev;
                return pipelineModalSelectionToSearchParams(prev, null);
            },
            { replace: true }
        );
    }, [setSearchParams]);

    /** Processes filters related handlers */

    const updateProcessesFilter = useCallback(
        (updates: Partial<ProcessesTableFiltersState>) => {
            setSearchParams((prev) =>
                processesTableFiltersStateToSearchParams(prev, {
                    ...searchParamsToProcessesTableFiltersState(prev),
                    ...updates,
                })
            );
        },
        [setSearchParams]
    );

    const clearProcessesFilters = useCallback(() => {
        setSearchParams((prev) => processesTableFiltersStateToSearchParams(prev, {}), { replace: true });
    }, [setSearchParams]);

    /** Processes side panel related handlers */

    const openProcessesSidePanel = useCallback(
        (instanceId: string, selectedTaskIds?: string[]) => {
            setSearchParams((prev) => {
                const next = processesSidePanelInstanceToSearchParams(prev, instanceId);
                if (selectedTaskIds === undefined) return next;
                return processesSelectedTaskIdsToSearchParams(next, selectedTaskIds);
            });
        },
        [setSearchParams]
    );

    const closeProcessesSidePanel = useCallback(() => {
        setSearchParams(
            (prev) => {
                if (!prev.has(PROCESSES_SIDE_PANEL_INSTANCE_PARAM) && !prev.has(PROCESSES_SELECTED_TASK_IDS_PARAM))
                    return prev;
                return processesSidePanelInstanceToSearchParams(prev, null);
            },
            { replace: true }
        );
    }, [setSearchParams]);

    const toggleProcessesSidePanel = useCallback(
        (instanceId: string) => {
            if (processesSidePanelInstance === instanceId) {
                closeProcessesSidePanel();
                return;
            }
            openProcessesSidePanel(instanceId);
        },
        [closeProcessesSidePanel, openProcessesSidePanel, processesSidePanelInstance]
    );

    const toggleProcessesSelectedTask = useCallback(
        (taskId: string, selected: boolean) => {
            setSearchParams(
                (prev) => {
                    const currentIds = searchParamsToProcessesSelectedTaskIds(prev);
                    const nextIds = selected
                        ? currentIds.includes(taskId)
                            ? currentIds
                            : [...currentIds, taskId]
                        : currentIds.filter((id) => id !== taskId);
                    return processesSelectedTaskIdsToSearchParams(prev, nextIds);
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    /** Parent Processing page navigation handlers */

    const goToSummary = useCallback(() => {
        if (!projectId) return;
        navigate(buildSummaryPath(projectId));
    }, [navigate, projectId]);

    const goToPipeline = useCallback(
        (options?: { ruleId?: string; view?: ProcessingPipelineModalView }) => {
            if (!projectId) return;
            navigate(buildPipelinePath(projectId, options));
        },
        [navigate, projectId]
    );

    const goToProcesses = useCallback(
        (options?: {
            filters?: ProcessesTableFiltersState;
            selectedInstance?: string | null;
            selectedTaskIds?: string[];
        }) => {
            if (!projectId) return;
            navigate(
                buildProcessesPath(
                    projectId,
                    options?.filters ?? {},
                    options?.selectedInstance ?? null,
                    options?.selectedTaskIds ?? []
                )
            );
        },
        [navigate, projectId]
    );

    const goToProcessPlayground = useCallback(
        (instanceId: string) => {
            if (!projectId) return;
            navigate(buildProcessPlaygroundPath(projectId, instanceId));
        },
        [navigate, projectId]
    );

    const goToProcessEditor = useCallback(
        (instanceId: string, node?: { id: string }) => {
            if (!projectId) return;
            navigate(buildProcessEditorPath(projectId, instanceId, node ? { nodeId: node.id } : undefined));
        },
        [navigate, projectId]
    );

    const value: ProjectProcessingNavigationContextValue = {
        currentView,
        pipelineModal,
        processesFilters,
        processesSidePanelInstance,
        processesSelectedTaskIds,
        processEditorNodeId,
        openPipelineModal,
        setPipelineModalView,
        closePipelineModal,
        updateProcessesFilter,
        clearProcessesFilters,
        openProcessesSidePanel,
        closeProcessesSidePanel,
        toggleProcessesSidePanel,
        toggleProcessesSelectedTask,
        goToSummary,
        goToPipeline,
        goToProcesses,
        goToProcessPlayground,
        goToProcessEditor,
    };

    return (
        <ProjectProcessingNavigationContext.Provider value={value}>
            {children}
        </ProjectProcessingNavigationContext.Provider>
    );
}

export function useProjectProcessingNavigation(): ProjectProcessingNavigationContextValue {
    const context = useContext(ProjectProcessingNavigationContext);
    if (!context) {
        throw new Error('useProjectProcessingNavigation must be used within ProjectProcessingNavigationProvider');
    }
    return context;
}
