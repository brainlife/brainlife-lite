import { useAuth } from '@/contexts/AuthContext';
import { projectQueries } from '@/hooks/projectQueries';
import { tableQueries } from '@/hooks/tableQueries';
import type { IProject } from '@/models/Project.model';
import { useQuery } from '@tanstack/react-query';

export function canReadTables(project: IProject | null | undefined, userId: string | undefined): boolean {
    if (!project || !userId) return false;
    return (
        project.user_id === userId ||
        (project.admins ?? []).includes(userId) ||
        (project.members ?? []).includes(userId)
    );
}

export default function useProjectTables(projectId: string, participantsAvailable: boolean) {
    const { auth } = useAuth();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const allowed = participantsAvailable && canReadTables(project, auth?.payload?.sub?.toString());
    return useQuery(tableQueries.list(projectId, allowed));
}
