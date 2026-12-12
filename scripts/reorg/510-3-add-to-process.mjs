#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

movePaths({
    'src/features/ProjectData/components/DataTableActionAddToProcessDialog.tsx':
        'src/domains/instance/DataTableActionAddToProcessDialog.tsx',
});
