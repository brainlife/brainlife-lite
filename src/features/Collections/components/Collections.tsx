import useGetDataladCollections from '@/hooks/useGetDataladCollections';
import { ICollection } from '@/models/Collection.model';
import { Box, Skeleton } from '@chakra-ui/react';
import { useMemo } from 'react';
import CollectionsTable from './CollectionsTable';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';

function Collections() {
    const { data: collections, isLoading: getCollectionsIsLoading } = useGetDataladCollections();
    const { datatypesMap, isLoading } = useGetDatatypesMap();

    const uniqueifiedCollections = useMemo(() => {
        if (!collections) return [];

        const collectionGroups = new Map<string, ICollection[]>();
        collections.forEach((collection) => {
            let key = collection.path;
            if (collection.path.startsWith('OpenNeuro/')) {
                // OpenNeuro datasets have a path like: OpenNeuro/<OpenNeuroID>/<versionNumber>
                // We want to extract the ID and use it as a unique identifier
                const pathTokens = collection.path.split('/');
                pathTokens.splice(2, pathTokens.length - 2);
                key = pathTokens.join('/');
            }
            if (!key) return;

            const collectionInMap = collectionGroups.get(key);
            if (!collectionInMap) {
                collectionGroups.set(key, [collection]);
            } else {
                collectionGroups.set(key, [...collectionInMap, collection]);
            }
        });

        return Array.from(collectionGroups).map(([, collections]) => {
            const sortedCollections = collections.sort((a, b) => (a?.version || '').localeCompare(b?.version || ''));
            return sortedCollections[sortedCollections.length - 1];
        });
    }, [collections]);

    if (getCollectionsIsLoading || isLoading) {
        return (
            <Box mt="8" width="100%">
                <Skeleton h="80vh" w="100%" />
            </Box>
        );
    }

    return (
        <Box mt="2">
            <CollectionsTable
                datatypesMap={datatypesMap}
                numTotalItems={uniqueifiedCollections.length}
                collections={uniqueifiedCollections}
            />
        </Box>
    );
}

export default Collections;
