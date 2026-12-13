#!/usr/bin/env node
// P6 (#513) PR 11: move the task side panel that ProjectProcessEditor's node dialogs also render out of ProjectProcessingProcesses. One task's run, logs, files and diagnostics go to domains/task. The output actions, which render DatasetModal, go to composites/SidePanelTaskActions.
import { movePaths } from './movePaths.mjs';

const from = 'src/features/ProjectProcessingProcesses/components';
const task = 'src/domains/task';
const actions = 'src/composites/SidePanelTaskActions';

const taskFiles = [
    'SidePanelTaskRun.tsx',
    'SidePanelTaskRun.spec.tsx',
    'SidePanelTaskRunConfigs.tsx',
    'SidePanelTaskRunHistory.tsx',
    'SidePanelTaskRunLogs.tsx',
    'SidePanelTaskEffectiveConfig.tsx',
    'SidePanelTaskEffectiveConfig.spec.tsx',
    'SidePanelTaskFiles.tsx',
    'TaskDiagnostics.tsx',
    'TaskDiagnostics.spec.tsx',
    'TaskFiles.tsx',
    'TaskFiles.spec.tsx',
    'TaskFiles.legacy.spec.tsx',
    'TaskFiles.styles.ts',
    'TaskFile.tsx',
    'TaskFile.helpers.ts',
    'TaskDirectory.tsx',
    'TaskFilePreview.tsx',
    'LogFile.tsx',
    'AwsBatchTask.tsx',
    'AwsBatchTask.spec.tsx',
    'AwsBatchLogOutput.tsx',
    'DisplayService.tsx',
];

const moves = {
    'src/features/ProjectProcessingProcesses/hooks/useTaskDiagnostics.ts': `${task}/useTaskDiagnostics.ts`,
};
for (const file of taskFiles) moves[`${from}/${file}`] = `${task}/${file}`;
for (const file of ['SidePanelTaskActions.tsx', 'ArchiveOutputButton.tsx', 'DownloadOutputButton.tsx']) {
    moves[`${from}/${file}`] = `${actions}/${file}`;
}

movePaths(moves);
