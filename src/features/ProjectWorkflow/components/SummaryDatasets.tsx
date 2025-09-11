import { datasetQueries } from '@/hooks/datasetQueries';
import { Box, Skeleton, Stat, StatLabel, StatNumber, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import prettyBytes from 'pretty-bytes';
import { useParams } from 'react-router-dom';

function SummaryDatasets() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useQuery(datasetQueries.project.id(projectId, undefined));

    const totalDataObjects = data?.count;
    const totalDataObjectsSize = prettyBytes(data?.size || 0);

    if (isLoading) {
        return <Skeleton h="65px" />;
    }

    if (isError) {
        return <Text color="error">There was an error retrieving datasets for this project.</Text>;
    }

    return (
        <Box display="flex" alignItems="center">
            <Stat>
                <StatLabel mb="4" color="gray" fontWeight="bold">
                    Data Objects
                </StatLabel>
                <StatNumber fontSize="xl">
                    {totalDataObjects} ({totalDataObjectsSize})
                </StatNumber>
            </Stat>
        </Box>
    );
}

export default SummaryDatasets;
