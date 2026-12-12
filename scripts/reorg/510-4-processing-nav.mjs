#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

const from = 'src/features/ProjectProcessing/contexts';
const files = [
    'ProjectProcessingNavigationContext.tsx',
    'ProjectProcessingNavigationContext.helpers.ts',
    'ProjectProcessingNavigationContext.helpers.spec.ts',
];

movePaths(Object.fromEntries(files.map((file) => [`${from}/${file}`, `src/app/${file}`])));
