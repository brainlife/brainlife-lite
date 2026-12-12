#!/usr/bin/env node
// P6 (#513) PR 3: merge the MuiPreview feature into Admin, its only user, under Admin/components. File names stay the same.
import { movePaths } from './movePaths.mjs';

const from = 'src/features/MuiPreview';
const to = 'src/features/Admin/components';

movePaths({
    [`${from}/MuiPreviewButtons.tsx`]: `${to}/MuiPreviewButtons.tsx`,
    [`${from}/MuiPreviewCharts.tsx`]: `${to}/MuiPreviewCharts.tsx`,
    [`${from}/MuiPreviewDataDisplay.tsx`]: `${to}/MuiPreviewDataDisplay.tsx`,
    [`${from}/MuiPreviewFeedback.tsx`]: `${to}/MuiPreviewFeedback.tsx`,
    [`${from}/MuiPreviewInputs.tsx`]: `${to}/MuiPreviewInputs.tsx`,
    [`${from}/MuiPreviewNavigation.tsx`]: `${to}/MuiPreviewNavigation.tsx`,
    [`${from}/MuiPreviewOverlays.tsx`]: `${to}/MuiPreviewOverlays.tsx`,
    [`${from}/MuiPreviewPage.tsx`]: `${to}/MuiPreviewPage.tsx`,
    [`${from}/MuiPreviewPalette.tsx`]: `${to}/MuiPreviewPalette.tsx`,
    [`${from}/MuiPreviewSection.tsx`]: `${to}/MuiPreviewSection.tsx`,
    [`${from}/MuiPreviewSurfaces.tsx`]: `${to}/MuiPreviewSurfaces.tsx`,
    [`${from}/MuiPreviewTypography.tsx`]: `${to}/MuiPreviewTypography.tsx`,
    [`${from}/muiPreviewColors.ts`]: `${to}/muiPreviewColors.ts`,
});
