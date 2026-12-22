import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { projectQueries } from './projectQueries';

function useProjectPrivileges(
    projectId: string | undefined,
    userId: string | undefined
): {
    isAdmin: boolean;
    isMember: boolean;
    isGuest: boolean;
    projectAccess: 'public' | 'listed' | 'private';
    canEdit: boolean;
    isLoading: boolean;
} {
    const { data, isLoading } = useQuery(projectQueries.detail(projectId));

    const isAdmin = useMemo(() => {
        if (!data?.admins) return false;
        if (!userId) return false;
        return data.admins.includes(userId);
    }, [data, userId]);

    const isMember = useMemo(() => {
        if (!data?.members) return false;
        if (!userId) return false;
        return data.members.includes(userId);
    }, [data, userId]);

    const isGuest = useMemo(() => {
        if (!data?.guests) return false;
        if (!userId) return false;
        return data.guests.includes(userId);
    }, [data, userId]);

    let projectAccess: 'public' | 'listed' | 'private' = 'private';
    if (data?.access === 'public') projectAccess = 'public';
    else if (data?.listed) projectAccess = 'listed';

    return {
        isAdmin,
        isMember,
        isGuest,
        projectAccess,
        canEdit: (isAdmin || isMember) && !isLoading,
        isLoading: isLoading,
    };
}

export default useProjectPrivileges;
