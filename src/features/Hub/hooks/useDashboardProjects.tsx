import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { flattenUserProjects } from '../Hub.helpers';

/** The signed-in user's projects (owner, admin, member or guest), each once, newest first. */
function useDashboardProjects() {
    const { auth } = useAuth();
    const sub = auth?.payload?.sub?.toString();
    const { data, isLoading, isError } = useQuery(projectQueries.list.userProjects(sub));
    const projects = useMemo(() => flattenUserProjects(data), [data]);
    return { sub, buckets: data, projects, isLoading, isError };
}

export default useDashboardProjects;
