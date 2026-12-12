import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function useSidenavProjectNavContext(pathname: string): {
    isOnProjectDetailPage: boolean;
    isProjectMember: boolean | null;
} {
    const projectId = useMemo(() => {
        const projectMatch = matchPath({ path: '/projects/:projectId/*', end: true }, pathname);
        return projectMatch?.params.projectId;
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
