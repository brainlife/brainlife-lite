#!/usr/bin/env node
// P6 (#513) PR 2: merge the CompatibleViewer feature into ProjectData, its only user. The scene, launch and README files gain a compatibleViewer prefix so their names still say what they are inside ProjectData.
import { movePaths } from './movePaths.mjs';

const from = 'src/features/CompatibleViewer';
const to = 'src/features/ProjectData';

movePaths({
    [`${from}/CompatibleViewerDialog.tsx`]: `${to}/components/CompatibleViewerDialog.tsx`,
    [`${from}/CompatibleViewerDialog.spec.tsx`]: `${to}/components/CompatibleViewerDialog.spec.tsx`,
    [`${from}/scene.ts`]: `${to}/compatibleViewerScene.ts`,
    [`${from}/scene.spec.ts`]: `${to}/compatibleViewerScene.spec.ts`,
    [`${from}/launch.ts`]: `${to}/compatibleViewerLaunch.ts`,
    [`${from}/launch.spec.ts`]: `${to}/compatibleViewerLaunch.spec.ts`,
    [`${from}/README.md`]: `${to}/compatibleViewer.README.md`,
});
