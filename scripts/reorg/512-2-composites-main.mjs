#!/usr/bin/env node
// P5 (#512) PR 2: move the DatasetModal spec that main added (#533) after 512-2-composites.mjs ran.
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/components/DatasetModal/DatasetModalDetailsValidation.spec.tsx':
        'src/composites/DatasetModal/DatasetModalDetailsValidation.spec.tsx',
});
