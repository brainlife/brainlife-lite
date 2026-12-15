#!/usr/bin/env node
// P6 (#513) PR 10: move the process graph, the create-process and add-app dialogs, AddDataModal and the dataset table out of ProjectProcessEditor, ProjectProcessingPipeline and ProjectData, which share them. Pieces about one entity go to its domain. Pieces that render another domain's UI or a composite go to composites, since a domain may not import those.
import { readdirSync } from 'node:fs';
import { movePaths } from './movePaths.mjs';

const editor = 'src/features/ProjectProcessEditor';
const pipeline = 'src/features/ProjectProcessingPipeline';
const data = 'src/features/ProjectData';
const addAppModal = 'src/composites/ProcessEditorAddAppModal';
const dataTable = 'src/composites/DataTable';

const moves = {
    [`${editor}/processEditor.types.ts`]: 'src/domains/instance/ProcessGraph.model.ts',
    [`${editor}/hooks/useProcessEditorGraph.graph.ts`]: 'src/domains/instance/useProcessEditorGraph.graph.ts',
    [`${editor}/hooks/useProcessEditorGraph.defs.ts`]: 'src/domains/instance/useProcessEditorGraph.defs.ts',
    [`${editor}/hooks/useProcessEditorSetup.ts`]: 'src/domains/instance/useProcessEditorSetup.ts',
    [`${pipeline}/components/CreateProcessModal.tsx`]: 'src/domains/instance/CreateProcessModal.tsx',
    [`${pipeline}/components/NewCustomProcessButton.tsx`]: 'src/domains/instance/NewCustomProcessButton.tsx',
    [`${pipeline}/components/NewCustomProcessButton.spec.tsx`]: 'src/domains/instance/NewCustomProcessButton.spec.tsx',
    [`${pipeline}/components/PipelineAppNodeIO.tsx`]: 'src/composites/PipelineAppNodeIO.tsx',
    [`${pipeline}/components/PipelineEdge.helpers.ts`]: 'src/lib/PipelineEdge.helpers.ts',
    [`${pipeline}/hooks/usePipelineGraphHover.ts`]: 'src/lib/usePipelineGraphHover.ts',
    [`${editor}/components/TableSkeleton.tsx`]: 'src/ui/TableSkeleton.tsx',
    [`${editor}/components/AddDataModal.tsx`]: 'src/composites/AddDataModal.tsx',
    [`${data}/hooks/useDatasetPagination.tsx`]: 'src/domains/dataset/useDatasetPagination.tsx',
    [`${data}/hooks/useDatasetPagination.spec.tsx`]: 'src/domains/dataset/useDatasetPagination.spec.tsx',
    [`${data}/hooks/useDataTableState.tsx`]: `${dataTable}/useDataTableState.tsx`,
    [`${data}/hooks/useDataTableState.spec.tsx`]: `${dataTable}/useDataTableState.spec.tsx`,
};

for (const file of readdirSync(`${editor}/components`)) {
    if (file.startsWith('ProcessEditorAddAppModal')) moves[`${editor}/components/${file}`] = `${addAppModal}/${file}`;
}
for (const file of readdirSync(`${data}/components`)) {
    if (file.startsWith('DataTable') && !file.startsWith('DataTableHeaderActions')) {
        moves[`${data}/components/${file}`] = `${dataTable}/${file}`;
    }
}

movePaths(moves);
