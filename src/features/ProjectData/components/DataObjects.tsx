import { datasetQueries } from '@/hooks/datasetQueries';
import { AddIcon } from '@chakra-ui/icons';
import { Box, Button, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import DataTable from './DataTable';

// noop, we just need this to make table selectable. Selection is handled in DataTable
const noopSelectItems = () => {};

function DataObjects() {
    const { projectId } = useParams<{ projectId: string }>();
    const {
        data: dataset,
        isLoading: getDatasetIsLoading,
        isRefetching,
    } = useQuery(datasetQueries.project.id(projectId, undefined));

    if (getDatasetIsLoading || isRefetching) {
        return <Skeleton h="calc(100vh - 18rem)" mt="8rem" />;
    }

    return (
        <Box mt="4" mb={10}>
            <Box display="flex" mb="4" alignItems="center">
                <Button leftIcon={<AddIcon />} size="sm" colorScheme="primary" isDisabled>
                    Upload datasets
                </Button>
            </Box>
            {dataset?.datasets && dataset.datasets.length === 0 ? (
                <Text color="warning">No data in this project. Click the Upload Data button to get started.</Text>
            ) : (
                <DataTable
                    numTotalItems={dataset?.count || 0}
                    onSelectItems={noopSelectItems}
                    sizeTotalItems={dataset?.size || 0}
                    datasets={dataset?.datasets || []}
                    enableTableRowSelectActions={true}
                    tableContainerProps={{
                        maxW: {
                            base: 'calc(100vw - 1rem)',
                            md: 'calc(100vw - 2rem)',
                            lg: 'calc(100vw - 4rem)',
                            xl: 'calc(100vw - 6rem)',
                        },
                    }}
                />
            )}
        </Box>
    );
}

export default DataObjects;
