import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function useSidenavProjectNavContext(pathname: string) {
    const projectId = useMemo(() => {
        const projectMatch =
            matchPath({ path: '/projects/:projectId/*', end: false }, pathname) ??
            matchPath({ path: '/projects/:projectId', end: true }, pathname);
        const matchedProjectId = projectMatch?.params.projectId;

        if (!matchedProjectId) {
            return undefined;
        }

        return matchedProjectId;
    }, [pathname]);
    const { isAdmin, isMember, isGuest, isLoading } = useProjectPrivileges(projectId);

    return useMemo(() => {
        if (!projectId) {
            return { isOnProjectDetailPage: false, isProjectMember: null };
        }

        if (isLoading) {
            return { isOnProjectDetailPage: true, isProjectMember: null };
        }

        return {
            isOnProjectDetailPage: true,
            isProjectMember: isAdmin || isMember || isGuest,
        };
    }, [isAdmin, isGuest, isLoading, isMember, projectId]);
}

export default useSidenavProjectNavContext;
