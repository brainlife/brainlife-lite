#!/usr/bin/env node
// P7 (#514) PR 4: rename the two pipeline files in src/lib to names that say what they do.
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/lib/PipelineEdge.helpers.ts': 'src/lib/orthogonalPath.ts',
    'src/lib/usePipelineGraphHover.ts': 'src/lib/useGraphHover.ts',
});
