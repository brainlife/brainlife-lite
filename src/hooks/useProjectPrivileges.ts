import { getAuth } from '@/Auth';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { projectQueries } from './projectQueries';

function useProjectPrivileges(projectId: string | undefined) {
    const { payload, isInitialized } = getAuth();
    const { data, isLoading } = useQuery(projectQueries.detail(projectId));

    const isAdmin = useMemo(() => {
        if (!data?.admins) return false;
        const userId = payload.sub?.toString();
        if (!userId) return false;
        return data.admins.includes(userId);
    }, [data, payload]);

    const isMember = useMemo(() => {
        if (!data?.members) return false;
        const userId = payload.sub?.toString();
        if (!userId) return false;
        return data.members.includes(userId);
    }, [data, payload]);

    const isGuest = useMemo(() => {
        if (!data?.guests) return false;
        const userId = payload.sub?.toString();
        if (!userId) return false;
        return data.members.includes(userId);
    }, [data, payload]);

    const loading = isLoading || !isInitialized;

    return {
        isAdmin,
        isMember,
        isGuest,
        projectIsPublic: data?.access === 'public',
        canEdit: (isAdmin || isMember) && !loading,
        isLoading: isLoading,
    };
}

export default useProjectPrivileges;
