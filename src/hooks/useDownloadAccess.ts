import { useAuth } from '@/contexts/AuthContext';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';

/** Mirrors who the server lets download: signed-in users with a role in the project, or anyone signed in on a public one. */
function useDownloadAccess(projectId: string | undefined): { canDownload: boolean; disabledReason?: string } {
    const { auth } = useAuth();
    const { isAdmin, isMember, isGuest, projectAccess } = useProjectPrivileges(projectId);

    if (!auth.jwt) return { canDownload: false, disabledReason: 'Log in to download' };
    if (projectAccess !== 'public' && !isAdmin && !isMember && !isGuest)
        return { canDownload: false, disabledReason: "You don't have access to download this data" };
    return { canDownload: true };
}

export default useDownloadAccess;
