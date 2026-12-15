#!/usr/bin/env node
// P6 (#513) PR 6: move the Hub cards and dashboard hooks that ProjectOverview and ProjectProcessingSummary also use into the domain each one is about, and CompactRows into ui.
import { movePaths } from './movePaths.mjs';

const hooks = 'src/features/Hub/hooks';
const cards = 'src/features/Hub/components';

movePaths({
    [`${hooks}/useDashboardProjects.tsx`]: 'src/domains/project/useDashboardProjects.tsx',
    [`${hooks}/useDashboardProjects.spec.tsx`]: 'src/domains/project/useDashboardProjects.spec.tsx',

    [`${hooks}/useDashboardRuns.tsx`]: 'src/domains/task/useDashboardRuns.tsx',
    [`${hooks}/useDashboardRuns.spec.tsx`]: 'src/domains/task/useDashboardRuns.spec.tsx',
    [`${hooks}/useDashboardLatestRuns.tsx`]: 'src/domains/task/useDashboardLatestRuns.tsx',
    [`${cards}/CardRunsChart.tsx`]: 'src/domains/task/CardRunsChart.tsx',
    [`${cards}/CardLatestRuns.tsx`]: 'src/domains/task/CardLatestRuns.tsx',

    [`${hooks}/useDashboardApps.tsx`]: 'src/domains/app/useDashboardApps.tsx',
    [`${hooks}/useDashboardApps.spec.tsx`]: 'src/domains/app/useDashboardApps.spec.tsx',
    [`${cards}/CardMyApps.tsx`]: 'src/domains/app/CardMyApps.tsx',

    [`${hooks}/useDashboardResources.tsx`]: 'src/domains/resource/useDashboardResources.tsx',
    [`${hooks}/useDashboardResources.spec.tsx`]: 'src/domains/resource/useDashboardResources.spec.tsx',
    [`${hooks}/useDashboardManagedResources.tsx`]: 'src/domains/resource/useDashboardManagedResources.tsx',
    [`${hooks}/useDashboardManagedResources.spec.tsx`]: 'src/domains/resource/useDashboardManagedResources.spec.tsx',
    [`${cards}/CardCompute.tsx`]: 'src/domains/resource/CardCompute.tsx',
    [`${cards}/CardCompute.spec.tsx`]: 'src/domains/resource/CardCompute.spec.tsx',
    [`${cards}/CardMyResources.tsx`]: 'src/domains/resource/CardMyResources.tsx',

    [`${hooks}/useDashboardDatatypes.tsx`]: 'src/domains/datatype/useDashboardDatatypes.tsx',
    [`${cards}/CardDatatypes.tsx`]: 'src/domains/datatype/CardDatatypes.tsx',

    [`${cards}/CompactRows.tsx`]: 'src/ui/CompactRows.tsx',
});
