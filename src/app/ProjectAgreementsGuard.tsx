import ProjectAgreements from '@/domains/project/ProjectAgreements';
import { useAuth } from './AuthContext';
import { projectQueries } from '@/domains/project/projectQueries';
import { userQueries } from '@/domains/user/userQueries';
import { CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';

function ProjectAgreementsGuard({ children }: { children: React.ReactNode }) {
    const navigate = useNavigate();
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: projectIsLoading } = useQuery(projectQueries.detail(projectId));
    const { auth } = useAuth();
    const { data: user, isLoading: userIsLoading } = useQuery(userQueries.detail(auth.payload.sub?.toString() || ''));
    const userAgreements = user?.profile?.private?.agreements ?? {};

    const agreements = data?.agreements || [];
    const agreedToAll = agreements.every((agreement) => {
        if (!agreement._id) return false;
        return userAgreements[agreement._id] === true;
    });

    if (projectIsLoading || userIsLoading) {
        return <CircularProgress sx={{ padding: '1rem' }} />;
    }

    if (agreements.length === 0 || agreedToAll || data?.user_id === auth.payload.sub?.toString()) {
        return <>{children}</>;
    } else {
        return (
            <ProjectAgreements
                onCancel={() => {
                    navigate(`/projects/${projectId}`);
                }}
                userAgreements={userAgreements}
                userId={auth.payload.sub?.toString() || ''}
                agreements={agreements}
            />
        );
    }
}

export default ProjectAgreementsGuard;
