#!/usr/bin/env node
// P6 (#513) PR 9: move the app picker that ProjectProcessEditor and ProjectProcessingPipeline share with the Apps page out of Apps. The picker UI that also renders datatype and user components goes to composites/AppsPicker, the app-only pieces to domains/app, and SelectDatatype to domains/datatype.
import { movePaths } from './movePaths.mjs';

const apps = 'src/features/Apps';
const picker = 'src/composites/AppsPicker';

movePaths({
    [`${apps}/components/AppsPicker.tsx`]: `${picker}/AppsPicker.tsx`,
    [`${apps}/components/AppsListFilters.tsx`]: `${picker}/AppsListFilters.tsx`,
    [`${apps}/components/AppsPageListView.tsx`]: `${picker}/AppsPageListView.tsx`,
    [`${apps}/components/AppsPageListItem.tsx`]: `${picker}/AppsPageListItem.tsx`,
    [`${apps}/components/AppsPageListItem.spec.tsx`]: `${picker}/AppsPageListItem.spec.tsx`,
    [`${apps}/components/AppsPageListItemDatatypes.tsx`]: `${picker}/AppsPageListItemDatatypes.tsx`,
    [`${apps}/components/AppsPageSkeleton.tsx`]: 'src/domains/app/AppsPageSkeleton.tsx',
    [`${apps}/components/PopularApps.tsx`]: 'src/domains/app/PopularApps.tsx',
    [`${apps}/hooks/useAllApps.ts`]: 'src/domains/app/useAllApps.ts',
    [`${apps}/hooks/useAppsFilter.tsx`]: 'src/domains/app/useAppsFilter.tsx',
    [`${apps}/hooks/useAppsFilter.spec.tsx`]: 'src/domains/app/useAppsFilter.spec.tsx',
    [`${apps}/components/SelectDatatype.tsx`]: 'src/domains/datatype/SelectDatatype.tsx',
});
