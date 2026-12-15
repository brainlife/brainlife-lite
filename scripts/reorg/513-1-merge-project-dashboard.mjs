#!/usr/bin/env node
// P6 (#513) PR 1: merge the ProjectDashboard feature into ProjectOverview, its only user. File names stay the same.
import { movePaths } from './movePaths.mjs';

const from = 'src/features/ProjectDashboard';
const to = 'src/features/ProjectOverview/components';

movePaths({
    [`${from}/ProjectDashboard.tsx`]: `${to}/ProjectDashboard.tsx`,
    [`${from}/ProjectDashboard.spec.tsx`]: `${to}/ProjectDashboard.spec.tsx`,
    [`${from}/components/ProjectOverviewBand.tsx`]: `${to}/ProjectOverviewBand.tsx`,
    [`${from}/components/ProjectOverviewBand.spec.tsx`]: `${to}/ProjectOverviewBand.spec.tsx`,
    [`${from}/components/ProjectResourceCards.tsx`]: `${to}/ProjectResourceCards.tsx`,
    [`${from}/components/ProjectStatTiles.tsx`]: `${to}/ProjectStatTiles.tsx`,
    [`${from}/components/ProjectStatTiles.spec.tsx`]: `${to}/ProjectStatTiles.spec.tsx`,
    [`${from}/components/ProjectStatTiles.helpers.ts`]: `${to}/ProjectStatTiles.helpers.ts`,
    [`${from}/components/ProjectStatTiles.helpers.spec.ts`]: `${to}/ProjectStatTiles.helpers.spec.ts`,
});
