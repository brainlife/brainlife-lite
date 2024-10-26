import useGetDatasetsForCollection from '@/hooks/useGetDatasetsForCollection';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { Box, Skeleton, Text } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import CollectionsDataTable from './CollectionsDataTable';
import { useMemo } from 'react';

function CollectionPageData() {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data, isLoading: getDatasetsIsLoading } = useGetDatasetsForCollection(collectionId);
    const { datatypesMap, isLoading } = useGetDatatypesMap();

    const datasets = useMemo(() => {
        if (!data) return [];
        const dataWithDatatypes = [...data];
        return dataWithDatatypes.map(({ _id, dataset }) => {
            return {
                _id,
                dataset: {
                    ...dataset,
                    datatype: datatypesMap.get((dataset?.datatype || '') as string),
                },
            };
        });
    }, [data, datatypesMap]);

    if (isLoading || getDatasetsIsLoading) {
        return <Skeleton h="80vh" w="100%" />;
    }

    return (
        <Box>
            {(data || []).length === 0 ? (
                <Text color="warning">No data in this project. Click the Upload Data button to get started.</Text>
            ) : (
                <CollectionsDataTable
                    numTotalItems={datasets.length}
                    datasets={datasets}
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

export default CollectionPageData;
