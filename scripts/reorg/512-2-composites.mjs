#!/usr/bin/env node
// P5 (#512) PR 2: move the components about two or more entities from src/components into src/composites, following the components mapping on #466.
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/components/CopyDatasetsToProjectButton.tsx': 'src/composites/CopyDatasetsToProjectButton.tsx',
    'src/components/DataStatusIcon.tsx': 'src/composites/DataStatusIcon.tsx',
    'src/components/DatasetModal/DatasetModal.tsx': 'src/composites/DatasetModal/DatasetModal.tsx',
    'src/components/DatasetModal/DatasetModalActions.tsx': 'src/composites/DatasetModal/DatasetModalActions.tsx',
    'src/components/DatasetModal/DatasetModalAlerts.tsx': 'src/composites/DatasetModal/DatasetModalAlerts.tsx',
    'src/components/DatasetModal/DatasetModalDetails.tsx': 'src/composites/DatasetModal/DatasetModalDetails.tsx',
    'src/components/DatasetModal/DatasetModalDetailsValidation.tsx':
        'src/composites/DatasetModal/DatasetModalDetailsValidation.tsx',
    'src/components/DownloadDatasetButton.tsx': 'src/composites/DatasetModal/DownloadDatasetButton.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraph.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraph.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraph.types.ts':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraph.types.ts',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraph.utils.spec.ts':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraph.utils.spec.ts',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraph.utils.ts':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraph.utils.ts',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBox.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBox.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxDataset.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxDataset.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxEdge.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxEdge.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxFrame.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxFrame.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxOutput.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxOutput.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxTask.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxTask.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxUser.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphDetailBoxUser.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphEdgeSimple.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphEdgeSimple.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeDataset.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphNodeDataset.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeFrame.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphNodeFrame.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeOutput.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphNodeOutput.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeStorage.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphNodeStorage.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeTask.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphNodeTask.tsx',
    'src/components/DatasetProvenanceGraph/DatasetProvenanceGraphNodeUser.tsx':
        'src/composites/DatasetProvenanceGraph/DatasetProvenanceGraphNodeUser.tsx',
    'src/components/DatasetProvenanceGraph/ProvenanceGraphView.tsx':
        'src/composites/DatasetProvenanceGraph/ProvenanceGraphView.tsx',
    'src/components/RecentJobListItem.tsx': 'src/composites/RecentJobListItem.tsx',
});
