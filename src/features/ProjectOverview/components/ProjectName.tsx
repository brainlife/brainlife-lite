import { projectQueries } from '@/hooks/projectQueries';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import ProjectNameEdit from './ProjectNameEdit';

function ProjectName() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { isAdmin } = useProjectPrivileges(projectId);

    if (isAdmin) {
        return <ProjectNameEdit />;
    }

    return (
        <Box mb={2}>
            <Typography color="primary.main" variant="h6" className="line-clamp-1" fontWeight="bold">
                {data?.name}
            </Typography>
            <Typography color="text.secondary" variant="body2" className="line-clamp-1" fontWeight="bold" gutterBottom>
                {data?.desc}
            </Typography>
        </Box>
    );
}

export default ProjectName;
