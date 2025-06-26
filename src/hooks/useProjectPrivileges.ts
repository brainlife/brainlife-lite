import { useMemo } from 'react';
import { getAuth } from '@/Auth';
import useGetProjectById from '@hooks/useGetProjectById';

function useProjectPrivileges(projectId: string | undefined) {
    const { payload, isInitialized } = getAuth();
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

    const isGuest = useMemo(() => {
        if (!data?.guests) return false;
        const userId = payload.sub?.toString();
        if (!userId) return false;
        return data.members.includes(userId);
    }, [data, payload]);

    return { isAdmin, isMember, isGuest, isLoading: isLoading || !isInitialized };
}

export default useProjectPrivileges;
