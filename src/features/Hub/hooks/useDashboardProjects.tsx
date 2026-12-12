import { useAuth } from '@/app/AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import type { IProject } from '@/domains/project/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { flattenUserProjects, memberOrGuestProjects } from '@/domains/project/Project.helpers';

export interface DashboardScope {
    project: IProject;
}

/**
 * The signed-in user's projects (owner, admin, member or guest), each once, newest first; with a scope, just that
 * project.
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
