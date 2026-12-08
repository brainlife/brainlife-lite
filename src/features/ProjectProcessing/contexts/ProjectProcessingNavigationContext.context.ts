import { createContext } from 'react';
import {
    PipelineModalSelection,
    ProcessingPipelineModalView,
    ProcessingView,
} from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { ProcessesTableFiltersState } from '@/features/ProjectProcessingProcesses/processesTable.types';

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
    goToProcessEditor: (instanceId: string, node?: { id: string }) => void;
}

export const ProjectProcessingNavigationContext = createContext<ProjectProcessingNavigationContextValue | null>(null);
