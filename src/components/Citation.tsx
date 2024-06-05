import { Skeleton, Text } from '@chakra-ui/react';
import useGetCitation from '../hooks/useGetCitation';
import SafeRenderHTML from './SafeRenderHTML';

function Citation({ doi }: { doi: string | undefined }) {
    const { data, isLoading, isError } = useGetCitation(doi, 'text/x-bibliography; style=harvard3');

    if (isLoading) {
        return <Skeleton h="20px" mt="1" />;
    }

    if (isError) {
        return <Text color="error">Could not load citation</Text>;
    }

    return <SafeRenderHTML dirtyHTML={data} />;
}

export default Citation;
