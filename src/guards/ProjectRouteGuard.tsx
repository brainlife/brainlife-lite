import { CircularProgress, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import useProjectPrivileges from '../hooks/useProjectPrivileges';
import { PropsWithChildren } from 'react';

function ProjectRouteGuard({ children, strict = false }: PropsWithChildren<{ strict?: boolean }>) {
    const { projectId } = useParams<{ projectId: string }>();
    const { isAdmin, isMember, isGuest, projectIsPublic, isLoading } = useProjectPrivileges(projectId);

    if (isLoading) {
        return <CircularProgress sx={{ margin: '1rem' }} />;
    }

    let isOk = false;
    if (projectIsPublic && !strict) {
        // if strict, check if admin/member/guest even if public
        isOk = true;
    } else if (isAdmin || isMember || isGuest) {
        isOk = true;
    }

    if (!isOk) {
        return (
            <Typography color="warning.dark" sx={{ margin: '1rem' }}>
                You do not have permission to access this page. Please contact the project admin to get access.
            </Typography>
        );
    }

    return <>{children}</>;
}

export default ProjectRouteGuard;
