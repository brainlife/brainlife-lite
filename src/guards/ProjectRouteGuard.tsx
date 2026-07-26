import ProjectPageSkeleton from '@/features/Project/components/ProjectPageSkeleton';
import { Alert, AlertTitle, Box } from '@mui/material';
import { PropsWithChildren } from 'react';
import { useParams } from 'react-router-dom';
import useProjectPrivileges from '../hooks/useProjectPrivileges';
import AppRoutesStyles from '@/AppRoutes.styles';

/**
 * all: allow all roles including authenticated users that are not part of the project
 * admin: allow admin users
 * member: allow member users
 * guest: allow guest users
 */
function ProjectRouteGuard({
    children,
    publicProjectAccess = [],
    listedProjectAccess = [],
    privateProjectAccess = [],
}: PropsWithChildren<{
    publicProjectAccess: 'all' | ('admin' | 'member' | 'guest')[];
    listedProjectAccess: 'all' | ('admin' | 'member' | 'guest')[];
    privateProjectAccess: 'all' | ('admin' | 'member' | 'guest')[];
}>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { isAdmin, isMember, isGuest, projectAccess, isLoading } = useProjectPrivileges(projectId);

    if (isLoading) {
        return (
            <Box sx={{ margin: AppRoutesStyles.margin, paddingTop: '0.5rem' }}>
                <ProjectPageSkeleton />
            </Box>
        );
    }

    let isOk = false;
    let allowedRoles: ('admin' | 'member' | 'guest')[] | 'all' = [];

    if (projectAccess === 'public') {
        allowedRoles = publicProjectAccess;
    } else if (projectAccess === 'listed') {
        allowedRoles = listedProjectAccess;
    } else {
        allowedRoles = privateProjectAccess;
    }

    if (allowedRoles === 'all') {
        isOk = true;
    } else {
        isOk = allowedRoles.some(
            (role) => (role === 'admin' && isAdmin) || (role === 'member' && isMember) || (role === 'guest' && isGuest)
        );
    }

    if (!isOk) {
        return (
            <Alert severity="warning">
                <AlertTitle>
                    You do not have permission to access this page. Please contact the project admin to get access.
                </AlertTitle>
            </Alert>
        );
    }

    return <>{children}</>;
}

export default ProjectRouteGuard;

/**
 * ACCESS CONTROL MATRIX (for future reference):
 *
 * PUBLIC PROJECT
 * overview
 * - noauth: √
 * - public: √
 * - admin: √
 * - member: √
 * - guest: √
 * data
 * - noauth: X
 * - public: with agreement
 * - admin: with agreement
 * - member: with agreement
 * - guest: with agreement
 * processing
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 * analysis
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 * publications
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X

 * LISTED
 * overview
 * - noauth: √
 * - public: √
 * - admin: √
 * - member: √
 * - guest: √
 * data
 * - noauth: X
 * - public: X
 * - admin: with agreement
 * - member: with agreement
 * - guest: with agreement
 * processing
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 * analysis
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 * publications
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X

 * PRIVATE PROJECT
 * overview
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: √
 * data
 * - noauth: X
 * - public: X
 * - admin: with agreement
 * - member: with agreement
 * - guest: with agreement
 * processing
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 * analysis
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 * publications
 * - noauth: X
 * - public: X
 * - admin: √
 * - member: √
 * - guest: X
 */
