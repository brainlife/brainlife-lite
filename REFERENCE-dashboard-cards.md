# Reference only: project dashboard graph cards

This branch is a reference. It is not meant to be merged. It keeps, working and tested, the six graph cards that were taken out of the project dashboard stack (PRs 439 to 449 and 478) so the logic behind them can be consulted when the cards come back in a future PR with a better placement.

The branch is a snapshot of `dashboard-12-declutter` at `0d34431`, just before the cards were removed. It still contains the rest of that PR (Overview, sidebar Processing card, Processing summary).

## Where the card logic lives

Cards (Overview main column, in this order): Participants (with Phenotypes), Reports, Coverage, Tract profiles, ROI statistics, Connectivity.

- Slots, visibility rules and rendering: `src/features/ProjectDashboard/ProjectDashboard.tsx` (`cardSlots`; a card shows only when the project summary lists data for it)
- Components: `src/features/ProjectDashboard/components/Card*.tsx`, `*Plots.tsx`, `PhenotypeSection.tsx`, `ReportDrawer.tsx`, `DashboardControlBar.tsx` (Split by, Session, tags), `CardTagControl*`, `DashboardCardBody.tsx`, `DashboardPlot.tsx`, `LazyMount.tsx`, `RunsNote.tsx`
- Hooks: `src/features/ProjectDashboard/hooks/` (`useParticipantsCard`, `usePhenotypeCard`, `useReports`, `useReportViewer`, `useRoiStats`, `useTractProfiles`, `useConnectivity`, `useCardTags`, `useDashboardControls`, `useProjectTables`)
- Grouping, stats and plot helpers: `src/features/ProjectDashboard/ProjectDashboard.helpers.ts`, `ProjectDashboard.consts.ts`
- Queries: `src/hooks/dashboardQueries.ts` (summary, settings, files, connectivity matrices), `src/hooks/tableQueries.ts`, `src/hooks/useReportTicket.tsx`, `src/hooks/useSaveDashboardSettings.tsx`
- Fixtures and mock API: `e2e/dashboard/` (`mock-api.mjs`, `make-fixtures.mjs`, `fixtures/`)
- Design and plans: `docs/superpowers/specs/2026-12-05-project-dashboard-design.md`, `docs/superpowers/plans/`

## Backend dependency

The cards read `GET {VITE_WAREHOUSE_API_URL}dashboard/<projectId>/summary` and the files under it. That route did not exist on the production warehouse when the cards were removed, so against production the cards stay hidden. The e2e mock API serves it.
