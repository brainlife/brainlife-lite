#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/app/AppRouteList.tsx': 'src/app/AppRoutes.tsx',
});
