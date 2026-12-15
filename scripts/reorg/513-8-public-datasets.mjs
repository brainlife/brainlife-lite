#!/usr/bin/env node
// P6 (#513) PR 8: move the pieces the public dataset source pages share out of DANDI, ProjectData and PublicDatasetsAggregate. Dandiset UI and rules go to domains/dandi, the shift-click table hook to lib, and the public dataset breadcrumb and catalog cache to app.
import { movePaths } from './movePaths.mjs';

const dandi = 'src/features/DANDI';
const aggregate = 'src/features/PublicDatasetsAggregate';

movePaths({
    [`${dandi}/components/DANDIContributors.tsx`]: 'src/domains/dandi/DANDIContributors.tsx',
    [`${dandi}/components/DANDIDatasetSummary.tsx`]: 'src/domains/dandi/DANDIDatasetSummary.tsx',
    [`${dandi}/components/DANDIMetadataFields.tsx`]: 'src/domains/dandi/DANDIMetadataFields.tsx',
    [`${dandi}/components/DANDIVersionDetails.tsx`]: 'src/domains/dandi/DANDIVersionDetails.tsx',
    [`${dandi}/components/DANDIVersionSection.helpers.ts`]: 'src/domains/dandi/DANDIVersionSection.helpers.ts',
    [`${dandi}/components/DANDIVersionSection.helpers.spec.ts`]: 'src/domains/dandi/DANDIVersionSection.helpers.spec.ts',
    [`${dandi}/dandiDatatypeMapping.ts`]: 'src/domains/dandi/dandiDatatypeMapping.ts',
    [`${dandi}/dandiDatatypeMapping.spec.ts`]: 'src/domains/dandi/dandiDatatypeMapping.spec.ts',
    [`${dandi}/hooks/useDANDITableState.helpers.ts`]: 'src/domains/dandi/useDANDITableState.helpers.ts',
    [`${dandi}/hooks/useDANDITableState.helpers.spec.ts`]: 'src/domains/dandi/useDANDITableState.helpers.spec.ts',
    'src/features/ProjectData/hooks/useShiftClickSelection.ts': 'src/lib/useShiftClickSelection.ts',
    'src/features/ProjectData/hooks/useShiftClickSelection.spec.tsx': 'src/lib/useShiftClickSelection.spec.tsx',
    [`${aggregate}/publicDatasetNavigation.ts`]: 'src/app/publicDatasetNavigation.ts',
    [`${aggregate}/publicDatasetNavigation.spec.tsx`]: 'src/app/publicDatasetNavigation.spec.tsx',
    [`${aggregate}/publicDatasetCache.ts`]: 'src/app/publicDatasetCache.ts',
    [`${aggregate}/publicDatasetCache.spec.ts`]: 'src/app/publicDatasetCache.spec.ts',
    [`${aggregate}/publicDatasetDetailBreadcrumbs.spec.tsx`]: 'src/app/publicDatasetDetailBreadcrumbs.spec.tsx',
});
