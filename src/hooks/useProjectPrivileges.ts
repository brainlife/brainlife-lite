import { useMemo } from 'react';
import useGetProjectById from './useGetProjectById';
import useAuth from './useAuth';

function useProjectPrivileges(projectId: string | undefined) {
    const { payload, isInitialized } = useAuth();
    const { data, isLoading } = useGetProjectById(projectId);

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

    return { isAdmin, isMember, isLoading: isLoading || !isInitialized };
}

export default useProjectPrivileges;
