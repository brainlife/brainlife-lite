import { projectQueries } from '@/domains/project/projectQueries';
import type { IProject } from '@/domains/project/Project.model';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { flattenUserProjects, memberOrGuestProjects } from '@/domains/project/Project.helpers';

export interface DashboardScope {
    project: IProject;
}

/**
 * The given user's projects (owner, admin, member or guest), each once, newest first; with a scope, just that
 * project.
 */
function useDashboardProjects(userId: string | undefined, scope?: DashboardScope) {
    const { data, isLoading, isError } = useQuery({
        ...projectQueries.list.userProjects(userId),
        enabled: !scope && !!userId,
    });
    const scopedProject = scope?.project;
    const projects = useMemo(
        () => (scopedProject ? [scopedProject] : flattenUserProjects(data)),
        [scopedProject, data]
    );
    const memberProjects = useMemo(
        () =>
            scopedProject
                ? memberOrGuestProjects([scopedProject], userId)
                : [...(data?.memberOf ?? []), ...(data?.guestOf ?? [])],
        [scopedProject, data, userId]
    );
    return {
        sub: userId,
        projects,
        memberProjects,
        isLoading: scopedProject ? false : isLoading,
        isError: scopedProject ? false : isError,
    };
}

export default useDashboardProjects;
