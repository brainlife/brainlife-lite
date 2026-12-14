import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin } from '@/app/AuthContext.helpers';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { projectQueries } from './projectQueries';

function useProjectPrivileges(projectId: string | undefined): {
    isAdmin: boolean;
    /** a platform administrator, who counts as a project admin for protocols and compliance */
    isPlatformAdmin: boolean;
    isMember: boolean;
    isGuest: boolean;
    projectAccess: 'public' | 'listed' | 'private';
    canEdit: boolean;
    isLoading: boolean;
} {
    const { auth } = useAuth();
    const { data, isLoading } = useQuery(projectQueries.detail(projectId));

    const isAdmin = useMemo(() => {
        if (!data?.admins) return false;
        const userId = auth.payload.sub?.toString();
        if (!userId) return false;
        return data.admins.includes(userId);
    }, [data, auth.payload]);

    const isMember = useMemo(() => {
        if (!data?.members) return false;
        const userId = auth.payload.sub?.toString();
        if (!userId) return false;
        return data.members.includes(userId);
    }, [data, auth.payload]);

    const isGuest = useMemo(() => {
        if (!data?.guests) return false;
        const userId = auth.payload.sub?.toString();
        if (!userId) return false;
        return data.guests.includes(userId);
    }, [data, auth.payload]);

    return {
        isAdmin,
        isPlatformAdmin: isPlatformAdmin(auth.payload),
        isMember,
        isGuest,
        projectAccess: data?.access === 'public' ? 'public' : data?.listed ? 'listed' : 'private',
        canEdit: (isAdmin || isMember) && !isLoading,
        isLoading: isLoading,
    };
}

export default useProjectPrivileges;
