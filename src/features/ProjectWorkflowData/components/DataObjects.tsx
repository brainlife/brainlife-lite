import TableSkeleton from '@/components/TableSkeleton';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Heading, Skeleton, Text } from '@chakra-ui/react';
import useGetDatasetForProject from '@hooks/useGetDatasetForProject';
import useGetProjectById from '@hooks/useGetProjectById';
import { useParams } from 'react-router-dom';
import DataTable from './DataTable';

function DataObjects() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading: getProjectIsLoading } = useGetProjectById(projectId);
    const {
        data: dataset,
        isLoading: getDatasetIsLoading,
        isRefetching,
    } = useGetDatasetForProject(project?._id, undefined);

    if (getProjectIsLoading || getDatasetIsLoading || isRefetching) {
        return <Skeleton h="calc(100vh - 18rem)" mt="8rem" />;
    }

    return (
        <Box mt="4" mb={10}>
            <Box display="flex" justifyContent="space-between" mb="4" alignItems="center">
                <Heading size="md" color="primary">
                    Project Data
                </Heading>
                <Button h="40px" leftIcon={<AddIcon />} w="200px" size="lg" colorScheme="primary">
                    Import data
                </Button>
            </Box>
            {dataset?.datasets && dataset.datasets.length === 0 ? (
                <Text color="warning">No data in this project. Click the Upload Data button to get started.</Text>
            ) : (
                <DataTable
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
            )}
        </Box>
    );
}

export default DataObjects;
