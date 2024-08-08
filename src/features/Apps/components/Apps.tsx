import useGetApps from '@/hooks/useGetApps';
import { Box } from '@chakra-ui/react';

function Apps() {
    const { data, isLoading, isError } = useGetApps();
    console.log({ data });

    return <Box>{data?.count}</Box>;
}

export default Apps;
