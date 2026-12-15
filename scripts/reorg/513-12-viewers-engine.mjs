#!/usr/bin/env node
// P6 (#513) PR 12: move the project data view switch and the Neuroglancer viewer out of ProjectDataS3 into domains/project, and the validation engine's API client out of ValidationEngine into domains/validation.
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/features/ProjectDataS3/components/S3ProjectDataViewSwitch.tsx': 'src/domains/project/S3ProjectDataViewSwitch.tsx',
    'src/features/ProjectDataS3/components/NeuroglancerViewer.tsx': 'src/domains/project/NeuroglancerViewer.tsx',
    'src/features/ValidationEngine/validationEngine.ts': 'src/domains/validation/validationEngine.ts',
    'src/features/ValidationEngine/validationEngine.spec.ts': 'src/domains/validation/validationEngine.spec.ts',
});
