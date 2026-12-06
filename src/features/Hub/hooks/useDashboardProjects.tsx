import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { IProject } from '@/models/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { flattenUserProjects, memberOrGuestProjects } from '../Hub.helpers';

/** One project instead of all of the user's projects: the project dashboard reuses the Hub's hooks and cards. */
export interface DashboardScope {
    project: IProject;
}

/**
 * The signed-in user's projects (owner, admin, member or guest), each once, newest first; with a `scope`, only
 * that project (the user's project list is then not loaded).
 */
function useDashboardProjects(scope?: DashboardScope) {
    const { auth } = useAuth();
    const sub = auth?.payload?.sub?.toString();
    const { data, isLoading, isError } = useQuery({
        ...projectQueries.list.userProjects(sub),
        enabled: !scope && !!sub,
    });
    const scopedProject = scope?.project;
    const projects = useMemo(
        () => (scopedProject ? [scopedProject] : flattenUserProjects(data)),
        [scopedProject, data]
    );
    // where the user is a member or guest: the projects whose data agreements they have to accept
    const memberProjects = useMemo(
        () =>
            scopedProject
                ? memberOrGuestProjects([scopedProject], sub)
                : [...(data?.memberOf ?? []), ...(data?.guestOf ?? [])],
        [scopedProject, data, sub]
    );
    return {
        sub,
        projects,
        memberProjects,
        isLoading: scopedProject ? false : isLoading,
        isError: scopedProject ? false : isError,
    };
}

export default useDashboardProjects;
