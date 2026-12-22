import { useAuth } from '@/app/AuthContext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IProject, IProjectInstanceStat } from '@/domains/project/Project.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { getChartColorForTaskStatus } from '@/domains/task/useTaskStatusColor';
import { useMediaQuery } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { IDonutChartSegment } from '../components/DonutChart';
import {
    formatProjectDate,
    getProjectMembershipRole,
    resolveProjectAppNames,
    resolveProjectDatatypes,
} from './useProjectListItem.helpers';

export function useProjectListItem(project: IProject) {
    const { stats, access, listed, agreements, noPublicResource, update_date } = project;

    const { auth } = useAuth();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const isNarrowWindow = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true });
    const isMediumOrSmaller = useMediaQuery((theme) => theme.breakpoints.down('lg'), { noSsr: true });

    const isPrivate = access === 'private';
    let accessLabel = 'Public';
    if (isPrivate) accessLabel = listed ? 'Private · Listed' : 'Private';

    const datatypes = useMemo(
        () => resolveProjectDatatypes(stats?.datasets?.datatypes_detail, stats?.datasets?.datatypes, datatypesMap),
        [stats?.datasets?.datatypes_detail, stats?.datasets?.datatypes, datatypesMap]
    );

    const apps = useMemo(() => resolveProjectAppNames(stats?.apps), [stats?.apps]);

    const statuses: IDonutChartSegment[] = useMemo(() => {
        return (Object.entries(stats?.instances || {}) as [keyof IProjectInstanceStat, number][])
            .filter(([, value]) => value > 0)
            .map(([key, value]) => ({
                label: key.charAt(0).toUpperCase() + key.slice(1),
                color: getChartColorForTaskStatus(key as ETaskStatus),
                value,
            }));
    }, [stats?.instances]);

    return {
        chipOrientation: isNarrowWindow ? ('horizontal' as const) : ('vertical' as const),
        isMediumOrSmaller,
        subjectCount: stats?.datasets?.subject_count || 0,
        dataObjectCount: stats?.datasets?.count || 0,
        dataObjectSize: stats?.datasets?.size || 0,
        rulesCount: (stats?.rules?.active || 0) + (stats?.rules?.inactive || 0),
        agreementCount: agreements?.length || 0,
        canUsePublicResources: !noPublicResource,
        isPrivate,
        accessLabel,
        updatedLabel: formatProjectDate(update_date),
        membershipRole: getProjectMembershipRole(project, auth.payload.sub?.toString()),
        datatypes,
        apps,
        statuses,
    };
}
