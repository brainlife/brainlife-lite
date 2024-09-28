import Datatype, { IDatatypeDisplay } from '@/components/Datatype';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetSubjectsForProject from '@/hooks/useGetSubjectsForProject';
import { createDatatypeIdentifier } from '@/utils/Datatype.helpers';
import { Box, Skeleton, Stat, StatHelpText, StatLabel, StatNumber, Text, Link as ChakraLink } from '@chakra-ui/react';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';

function DatasetsSummary() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading, isError } = useGetDatasetForProject(projectId, undefined);
    const {
        data: subjects,
        isLoading: getSubjectsIsLoading,
        isError: getSubjectsIsError,
    } = useGetSubjectsForProject(projectId);

    const totalDataObjects = data?.count;
    const totalDataObjectsSize = prettyBytes(data?.size || 0);

    const aggregatedDatatypes = useMemo(() => {
        const datasets = new Map<string, { dataset: IDatatypeDisplay; count: number }>();
        (data?.datasets || []).forEach((dataset) => {
            const id = createDatatypeIdentifier(dataset?.datatype?._id || '', dataset?.datatype_tags || []);
            const datasetFromMap = datasets.get(id);
            if (datasetFromMap) {
                datasets.set(id, { ...datasetFromMap, count: datasetFromMap.count + 1 });
            } else {
                datasets.set(id, {
                    dataset: {
                        supportsJupyterNotebook: dataset.datatype?.groupAnalysis || false,
                        name: dataset.datatype?.name || '',
                        datatypeTags: dataset?.datatype_tags || [],
                    },
                    count: 1,
                });
            }
        });
        return Array.from(datasets).sort();
    }, [data?.datasets]);

    if (isLoading || getSubjectsIsLoading) {
        return <Skeleton h="80px" />;
    }

    if (isError || getSubjectsIsError) {
        return <Text color="error">There was an error retrieving datasets for this project.</Text>;
    }

    return (
        <Box display="flex" justifyContent="space-between" alignItems="center" h="100%">
            <Box minW="150px" marginRight="2">
                <Stat display="flex" justifyContent="center">
                    <StatLabel>Data Objects</StatLabel>
                    <StatNumber fontSize="xl">
                        {totalDataObjects} ({totalDataObjectsSize})
                    </StatNumber>
                    <StatHelpText>Subjects: {subjects?.length}</StatHelpText>
                </Stat>
            </Box>
            <Box overflowY="auto" maxH="200px">
                {aggregatedDatatypes.length === 0 && (
                    <Box fontSize="xs">
                        <Text display="inline" color="warning">
                            You don't have any data in this project.{' '}
                        </Text>
                        <ChakraLink as={Link} to="data" display="inline" color="primary">
                            Click here to import data.
                        </ChakraLink>
                    </Box>
                )}
                {aggregatedDatatypes.map(([id, data]) => (
                    <Box key={id} display="flex">
                        <Text w="50px" minW="50px" fontSize="xs">
                            ({data.count})
                        </Text>
                        <Datatype key={id} {...data.dataset} />
                    </Box>
                ))}
            </Box>
        </Box>
    );
}

export default DatasetsSummary;
