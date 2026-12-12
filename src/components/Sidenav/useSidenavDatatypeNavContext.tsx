import { useAuth } from '@/contexts/AuthContext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { matchPath } from 'react-router-dom';

function useSidenavDatatypeNavContext(pathname: string): {
    isOnDatatypeDetailPage: boolean;
    isDatatypeMember: boolean | null;
} {
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const datatypeId = useMemo(() => {
        const datatypeMatch = matchPath({ path: '/datatypes/:datatypeId/*', end: true }, pathname);
        return datatypeMatch?.params.datatypeId;
    }, [pathname]);
    const { data: datatype, isLoading } = useQuery(datatypeQueries.detail(datatypeId));

    return useMemo(() => {
        if (!datatypeId) {
            return { isOnDatatypeDetailPage: false, isDatatypeMember: null };
        }

        if (isLoading) {
            return { isOnDatatypeDetailPage: true, isDatatypeMember: null };
        }

        if (!datatype) {
            return { isOnDatatypeDetailPage: true, isDatatypeMember: false };
        }

        return {
            isOnDatatypeDetailPage: true,
            isDatatypeMember: !!userId && (datatype.admins ?? []).includes(userId),
        };
    }, [datatype, datatypeId, isLoading, userId]);
}

export default useSidenavDatatypeNavContext;
