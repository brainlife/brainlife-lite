import useGetApps from '@/hooks/useGetApps';
import { Box, Skeleton, Text } from '@chakra-ui/react';
import AppsTable from './AppsTable';

function Apps() {
    const { data, isLoading, isError } = useGetApps();
    console.log({ data });

    if (isLoading) {
        return (
            <Box mt="8">
                <Skeleton h="800px" />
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
        <Box mt="2">
            <AppsTable
                tableContainerProps={{
                    maxW: {
                        base: 'calc(100vw - 270px - 2rem)',
                        md: 'calc(100vw - 270px - 4rem)',
                        lg: 'calc(100vw - 270px - 8rem)',
                        xl: 'calc(100vw - 270px - 12rem)',
                    },
                }}
                apps={data || []}
                numTotalItems={data?.length || 0}
            />
        </Box>
    );
}

export default Apps;
