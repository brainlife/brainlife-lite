#!/usr/bin/env node
import { movePaths } from './movePaths.mjs';

const from = 'src/features/ProjectDataS3/components';
const niivueFiles = [
    'NiiVueViewer.tsx',
    'NiiVueViewer.spec.tsx',
    'csd-glyphs.js',
    'csd-mesh.js',
    'csd-overlay.js',
    'csd-overlay.d.ts',
    'mesh-loader.js',
    'mesh-loader.d.ts',
    'niivueTracts.ts',
    'niivueTracts.spec.ts',
    'README.md',
];

movePaths({
    ...Object.fromEntries(niivueFiles.map((file) => [`${from}/${file}`, `src/ui/NiiVue/${file}`])),
    [`${from}/TiffImageViewer.tsx`]: 'src/ui/TiffImageViewer.tsx',
    [`${from}/TiffImageViewer.helpers.ts`]: 'src/ui/TiffImageViewer.helpers.ts',
});
