#!/usr/bin/env node
// P5 (#512) PR 4: move the components that one feature uses from src/components into that feature, and usModalState into src/lib as useModalState, following the components mapping on #466.
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/components/Markdown/AgentMarkdown.module.css': 'src/features/Assistant/components/AgentMarkdown.module.css',
    'src/components/Markdown/AgentMarkdown.tsx': 'src/features/Assistant/components/AgentMarkdown.tsx',
    'src/components/Markdown/provenance.fixture.ts': 'src/features/Assistant/components/provenance.fixture.ts',
    'src/components/Markdown/provenance.spec.ts': 'src/features/Assistant/components/provenance.spec.ts',
    'src/components/Markdown/provenance.ts': 'src/features/Assistant/components/provenance.ts',
    'src/components/TableSkeleton.tsx': 'src/features/ProjectProcessEditor/components/TableSkeleton.tsx',
    'src/components/ArchiveOutputButton.tsx':
        'src/features/ProjectProcessingProcesses/components/ArchiveOutputButton.tsx',
    'src/components/AwsBatchLogOutput.tsx': 'src/features/ProjectProcessingProcesses/components/AwsBatchLogOutput.tsx',
    'src/components/AwsBatchTask.spec.tsx': 'src/features/ProjectProcessingProcesses/components/AwsBatchTask.spec.tsx',
    'src/components/AwsBatchTask.tsx': 'src/features/ProjectProcessingProcesses/components/AwsBatchTask.tsx',
    'src/components/DatatypeFetcher.tsx': 'src/features/ProjectProcessingProcesses/components/DatatypeFetcher.tsx',
    'src/components/DisplayService.tsx': 'src/features/ProjectProcessingProcesses/components/DisplayService.tsx',
    'src/components/DownloadOutputButton.tsx':
        'src/features/ProjectProcessingProcesses/components/DownloadOutputButton.tsx',
    'src/components/TaskFiles/LogFile.tsx': 'src/features/ProjectProcessingProcesses/components/LogFile.tsx',
    'src/components/SidePanelProvider.tsx': 'src/features/ProjectProcessingProcesses/components/SidePanelProvider.tsx',
    'src/components/TaskFiles/TaskDirectory.tsx':
        'src/features/ProjectProcessingProcesses/components/TaskDirectory.tsx',
    'src/components/TaskFiles/TaskFile.helpers.ts':
        'src/features/ProjectProcessingProcesses/components/TaskFile.helpers.ts',
    'src/components/TaskFiles/TaskFile.tsx': 'src/features/ProjectProcessingProcesses/components/TaskFile.tsx',
    'src/components/TaskFiles/TaskFilePreview.tsx':
        'src/features/ProjectProcessingProcesses/components/TaskFilePreview.tsx',
    'src/components/TaskFiles/TaskFiles.legacy.spec.tsx':
        'src/features/ProjectProcessingProcesses/components/TaskFiles.legacy.spec.tsx',
    'src/components/TaskFiles/TaskFiles.spec.tsx':
        'src/features/ProjectProcessingProcesses/components/TaskFiles.spec.tsx',
    'src/components/TaskFiles/TaskFiles.styles.ts':
        'src/features/ProjectProcessingProcesses/components/TaskFiles.styles.ts',
    'src/components/TaskFiles/TaskFiles.tsx': 'src/features/ProjectProcessingProcesses/components/TaskFiles.tsx',
    'src/components/FilteredSubjectSessionByInputDisplayTable.tsx':
        'src/features/ProjectProcessingSummary/components/FilteredSubjectSessionByInputDisplayTable.tsx',
    'src/components/FilteredSubjectSessionDisplayTable.tsx':
        'src/features/ProjectProcessingSummary/components/FilteredSubjectSessionDisplayTable.tsx',
    'src/components/DonutChart.spec.tsx': 'src/features/Projects/components/DonutChart.spec.tsx',
    'src/components/DonutChart.tsx': 'src/features/Projects/components/DonutChart.tsx',
    'src/components/NewProjectModal.tsx': 'src/features/Projects/components/NewProjectModal.tsx',
    'src/components/selectors/ResourceSelector.tsx': 'src/features/Projects/components/ResourceSelector.tsx',
    'src/components/Citation.tsx': 'src/features/Publications/components/Citation.tsx',
    'src/components/DatasetModal/usModalState.tsx': 'src/lib/useModalState.ts',
});
