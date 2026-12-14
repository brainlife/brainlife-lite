#!/usr/bin/env node
// P7 (#514) PR 6: move lib files that know about an entity into its domain, and drop "Next" from
// the datatype component file names now that the old components are gone. File contents stay the same.
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/lib/externalNifti.utils.ts': 'src/domains/dataset/externalNifti.utils.ts',
    'src/lib/externalNifti.utils.spec.ts': 'src/domains/dataset/externalNifti.utils.spec.ts',
    'src/lib/zarrVectors.utils.ts': 'src/domains/dataset/zarrVectors.utils.ts',
    'src/lib/zarrVectors.utils.spec.ts': 'src/domains/dataset/zarrVectors.utils.spec.ts',
    'src/lib/jsonViewer.ts': 'src/domains/datatype/jsonViewer.ts',
    'src/lib/jsonViewer.spec.ts': 'src/domains/datatype/jsonViewer.spec.ts',
    'src/lib/useWebSocket.tsx': 'src/domains/instance/useWebSocket.tsx',
    'src/domains/datatype/DatatypeNext.tsx': 'src/domains/datatype/Datatype.tsx',
    'src/domains/datatype/DatatypeChipNext.tsx': 'src/domains/datatype/DatatypeChip.tsx',
});
