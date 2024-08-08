import Datatype, { IDatatypeDisplay } from '@/components/Datatype';
import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import useGetSubjectsForProject from '@/hooks/useGetSubjectsForProject';
import { IDataType } from '@/models/App.model';
import { generateDatatypeId } from '@/utils/Datatype.helpers';
import { Badge, Box, Skeleton, Stat, StatHelpText, StatLabel, StatNumber, Text } from '@chakra-ui/react';
import prettyBytes from 'pretty-bytes';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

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
            const id = generateDatatypeId(dataset?.datatype?._id || '', dataset?.datatype_tags || []);
            const datasetFromMap = datasets.get(id);
            console.log({ id });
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

    if (isLoading) {
        return <Skeleton h="80px" />;
    }

    if (isError) {
        return <Text color="error">There was an error retrieving datasets for this project.</Text>;
    }

    return (
        <Box display="flex" justifyContent="space-around" alignItems="center" h="100%">
            <Box minW="100px">
                <Stat>
                    <StatLabel>Data Objects</StatLabel>
                    <StatNumber fontSize="lg">
                        {totalDataObjects} ({totalDataObjectsSize})
                    </StatNumber>
                    <StatHelpText>Subjects: {subjects?.length}</StatHelpText>
                </Stat>
            </Box>
            <Box overflowY="auto" maxH="180px">
                {aggregatedDatatypes.map(([id, data]) => (
                    <Box display="flex">
                        <Text mr="1" fontSize="xs">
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
