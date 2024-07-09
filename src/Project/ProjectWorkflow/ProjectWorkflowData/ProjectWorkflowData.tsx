import { Box, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetDatasetForProject from '../../../hooks/useGetDatasetForProject';
import useGetProjectById from '../../../hooks/useGetProjectById';
import ProjectWorkflowDataTable from './ProjectWorkflowDataTable';
import ProjectWorkflowDataTableSkeleton from './ProjectWorkflowDataTableSkeleton';

function ProjectWorkflowData() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading } = useGetProjectById(projectId);
    const { data: dataset, isLoading: getDatasetIsLoading } = useGetDatasetForProject(project?._id, undefined);

    if (getProjectIsLoading || getDatasetIsLoading) {
        return <ProjectWorkflowDataTableSkeleton />;
    }

    if (dataset?.datasets && dataset.datasets.length === 0) {
        return (
            <Box mt="4" mb="10">
                <Text color="warning">No data in this project</Text>
            </Box>
        );
    }

    return (
        <Box mt="4" mb={10}>
            <ProjectWorkflowDataTable datasets={dataset?.datasets || []} />
        </Box>
    );
}

export default ProjectWorkflowData;
