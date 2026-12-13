#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/domains/app/AppIODiagram.tsx': 'src/composites/AppIODiagram.tsx',
    'src/domains/app/DisplayAppSummary.tsx': 'src/composites/DisplayAppSummary.tsx',
    'src/app/AppRoutes.tsx': 'src/app/AppRouteList.tsx',
});
