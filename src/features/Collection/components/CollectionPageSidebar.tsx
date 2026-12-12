import DatatypeNext from '@/domains/datatype/DatatypeNext';
import PageSection from '@/components/Layout/PageSection';
import { useCollectionNavigation } from '@/features/Collections/contexts/CollectionNavigationContext';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import useGetDataladCollectionVersions from '@/domains/collection/useGetDataladCollectionVersions';
import { ICollection } from '@/domains/collection/Collection.model';
import { Box, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { ReactNode } from 'react';
import { collectionVersionOptions } from '../Collection.helpers';
import CollectionVersionListItem from './CollectionVersionListItem';

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Stack spacing={0.25}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                {children}
            </Typography>
        </Stack>
    );
}

function CollectionPageSidebar({ collection }: { collection: ICollection }) {
    const { collectionId } = useCollectionNavigation();
    const { data: collectionVersions, isLoading } = useGetDataladCollectionVersions(collection.path);
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());
    const versions = collectionVersionOptions(collection, collectionVersions);
    const authors = (collection.dataset_description?.Authors || []).filter(Boolean);
    const funding = (collection.dataset_description?.Funding || []).filter((item) => item.length > 0);
    const datatypes = Object.entries(collection.stats?.datatypes || {}).map(([datatypeId, count]) => ({
        datatypeId,
        datatype: datatypesMap?.get(datatypeId)?.datatype,
        count,
    }));

    return (
        <Stack spacing={4}>
            <PageSection title="Versions">
                {isLoading && versions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        Loading versions…
                    </Typography>
                ) : versions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No versions found.
                    </Typography>
                ) : (
                    <Stack
                        spacing={1.25}
                        sx={{
                            maxHeight: 500,
                            overflowY: 'auto',
                            pr: 0.5,
                        }}
                    >
                        {versions.reverse().map((version) => (
                            <CollectionVersionListItem
                                key={version._id}
                                collectionId={version._id}
                                version={version.version}
                                isCurrent={version._id === collectionId}
                            />
                        ))}
                    </Stack>
                )}
            </PageSection>
            <PageSection title="Details">
                <Stack spacing={2}>
                    <InfoRow label="Authors">{authors.length > 0 ? authors.join(', ') : 'No authors listed.'}</InfoRow>
                    <Stack spacing={0.75}>
                        <Typography variant="caption" color="text.secondary">
                            Datatypes
                        </Typography>
                        {datatypes.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                No datatypes found.
                            </Typography>
                        ) : (
                            <Stack spacing={1}>
                                {datatypes.map(({ datatypeId, datatype, count }) => (
                                    <Box
                                        key={datatypeId}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 1,
                                        }}
                                    >
                                        <Box sx={{ minWidth: 0 }}>
                                            {datatype?.name ? (
                                                <DatatypeNext
                                                    name={datatype.name}
                                                    useShortName
                                                    supportsGroupAnalysis={!!datatype.groupAnalysis}
                                                    supportsValidation={!!datatype.validator}
                                                    datatypeTags={[]}
                                                    annotations={[]}
                                                />
                                            ) : (
                                                <Typography variant="body2">{datatypeId}</Typography>
                                            )}
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>
                                            {count.toLocaleString()}
                                        </Typography>
                                    </Box>
                                ))}
                            </Stack>
                        )}
                    </Stack>
                </Stack>
            </PageSection>
            <PageSection title="Funding">
                {funding.length === 0 ? (
                    <Typography variant="body2" color="warning.main">
                        No funding
                    </Typography>
                ) : (
                    <Stack spacing={1}>
                        {funding.map((item) => (
                            <Typography key={item} variant="body2" color="text.secondary">
                                {item}
                            </Typography>
                        ))}
                    </Stack>
                )}
            </PageSection>
        </Stack>
    );
}

export default CollectionPageSidebar;
