#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/AppRoutes.styles.ts': 'src/components/Layout/Page.styles.ts',
    'src/AppRoutes.styles.spec.tsx': 'src/components/Layout/Page.styles.spec.tsx',
});
