import { downloadFile } from '@/lib/downloadFile';
import { toXlsx } from '@/lib/xlsx.helpers';
import { useSnackbar } from 'notistack';
import { useMemo } from 'react';
import { summarizeProjects } from '../Hub.helpers';
import useDashboardApps from '@/domains/app/useDashboardApps';
import useDashboardAttention from './useDashboardAttention';
import useDashboardDatatypes from '@/domains/datatype/useDashboardDatatypes';
import useDashboardLatestRuns from '@/domains/task/useDashboardLatestRuns';
import useDashboardManagedResources from '@/domains/resource/useDashboardManagedResources';
import useDashboardProjects from '@/domains/project/useDashboardProjects';
import useDashboardPublications from './useDashboardPublications';
import useDashboardResources from '@/domains/resource/useDashboardResources';
import useDashboardRuns from '@/domains/task/useDashboardRuns';
import { buildDashboardSheets } from './useDashboardWorkbook.helpers';

/**
 * The dashboard download: the same data hooks the panels use (TanStack Query shares their requests), turned into one
 * spreadsheet by buildDashboardSheets. Ready once every panel's data has loaded, and runs are fresh rather than cached.
 */
function useDashboardWorkbook(userId: string | undefined) {
    const { enqueueSnackbar } = useSnackbar();
    const { projects, isLoading: projectsLoading } = useDashboardProjects(userId);
    const recentRuns = useDashboardRuns('recent', userId);
    const yearRuns = useDashboardRuns('year', userId);
    const { publications, isReady: publicationsReady } = useDashboardPublications(userId);
    const attention = useDashboardAttention(userId);
    const datatypes = useDashboardDatatypes(userId);
    const resources = useDashboardResources(userId);
    const apps = useDashboardApps(userId);
    const latestRuns = useDashboardLatestRuns(userId);
    const managedResources = useDashboardManagedResources(userId);
    const totals = useMemo(() => summarizeProjects(projects), [projects]);

    const isReady =
        !projectsLoading &&
        recentRuns.isReady &&
        yearRuns.isReady &&
        publicationsReady &&
        attention.isReady &&
        datatypes.isReady &&
        resources.isReady &&
        apps.isReady &&
        latestRuns.isReady &&
        managedResources.isReady;

    const download = async () => {
        try {
            const sheets = buildDashboardSheets({
                totals,
                last30: recentRuns.last30,
                publications: publications.length,
                months: yearRuns.months,
                attention: attention.items,
                datatypes: datatypes.totals,
                datatypeName: datatypes.nameOf,
                compute: resources.totals,
                resourcesById: resources.resourcesById,
                apps: apps.apps,
                appUsageMonths: apps.usageMonths,
                projects,
                latestRuns: latestRuns.latest,
                managedResources: managedResources.resources,
            });
            downloadFile(
                `brainlife-dashboard-${new Date().toISOString().slice(0, 10)}.xlsx`,
                await toXlsx(sheets),
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            );
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Unable to download the dashboard data', { variant: 'error' });
        }
    };

    return { isReady, download };
}

export default useDashboardWorkbook;
