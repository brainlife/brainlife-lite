import { appQueries } from '@/hooks/appQueries';
import { Box, Skeleton, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import AppsTable from './AppsTable';

function Apps() {
    const { data, isLoading, isError } = useQuery(appQueries.list());
    if (isLoading) {
        return (
            <Box mt="8">
                <Skeleton h="76vh" />
            </Box>
        );
    }

    if (isError) {
        return (
            <Text size="sm" color="error">
                There was an error
            </Text>
        );
    }

    return (
        <Box mt="2" width="100%">
            <AppsTable apps={data || []} numTotalItems={data?.length || 0} />
        </Box>
    );
}

export default Apps;
