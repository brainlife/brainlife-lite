import { Box, Button, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import useGetDatasetForProject from '@hooks/useGetDatasetForProject';
import useGetProjectById from '@hooks/useGetProjectById';
import ProjectWorkflowDataTable from '@features/ProjectWorkflowData/components/ProjectWorkflowDataTable';
import ProjectWorkflowDataTableSkeleton from '@features/ProjectWorkflowData/components/ProjectWorkflowDataTableSkeleton';
import { AddIcon } from '@chakra-ui/icons';

function ProjectWorkflowDataTableObjects() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading } = useGetProjectById(projectId);
    const {
        data: dataset,
        isLoading: getDatasetIsLoading,
        isRefetching,
    } = useGetDatasetForProject(project?._id, undefined);

    if (getProjectIsLoading || getDatasetIsLoading || isRefetching) {
        return <ProjectWorkflowDataTableSkeleton />;
    }

    if (dataset?.datasets && dataset.datasets.length === 0) {
        return (
            <Box mt="4" mb="10">
                <Box display="flex" justifyContent="space-between" mb="4">
                    <Text color="warning">No data in this project. Click the Upload Data button to get started.</Text>
                    <Button h="40px" leftIcon={<AddIcon />} w="200px" size="lg" colorScheme="primary">
                        Upload data
                    </Button>
                </Box>
            </Box>
        );
    }

    return (
        <Box mt="4" mb={10}>
            <Box display="flex" justifyContent="flex-end" mb="4">
                <Button h="40px" leftIcon={<AddIcon />} w="200px" size="lg" colorScheme="primary">
                    Upload data
                </Button>
            </Box>
            <ProjectWorkflowDataTable
                onSelectItems={() => {}}
                numTotalItems={dataset?.count || 0}
                sizeTotalItems={dataset?.size || 0}
                datasets={dataset?.datasets || []}
                tableContainerProps={{
                    maxW: {
                        base: 'calc(100vw - 270px - 2rem)',
                        md: 'calc(100vw - 270px - 4rem)',
                        lg: 'calc(100vw - 270px - 8rem)',
                        xl: 'calc(100vw - 270px - 12rem)',
                    },
                }}
            />
        </Box>
    );
}

export default ProjectWorkflowDataTableObjects;
