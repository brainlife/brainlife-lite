import PageSection from '@/components/PageSection';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { IBossDBProject } from '@/models/BossDB.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Folders, User } from 'lucide-react';
import { ReactNode } from 'react';
import BossDBCollectionListItem from './BossDBCollectionListItem';

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Stack spacing={0.25}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2">{children}</Typography>
        </Stack>
    );
}

function BossDBPageSidebar({ collection }: { collection: IBossDBProject }) {
    const collectionIds = collection.collections ?? [];
    const tags = collection.tags ?? [];
    const { data: projectMetadata } = useQuery(bossDBQueries.projectMetadata(collection.id));
    const { data: collectionResources } = useQuery(bossDBQueries.collectionDetails(collectionIds));
    const creator = projectMetadata?.attributes.Creator;

    return (
        <Stack spacing={4}>
            <PageSection title="Details" icon={<User size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    {creator?.Name && <InfoRow label="Contact">{creator.Name}</InfoRow>}
                    <InfoRow label="Access">{collection.public ? 'Public' : 'Private'}</InfoRow>
                    {collection.brainloc && <InfoRow label="Region">{collection.brainloc}</InfoRow>}
                    {collection.status && <InfoRow label="Status">{collection.status}</InfoRow>}
                    {tags.length > 0 && (
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                Tags
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                                {tags.map((tag) => (
                                    <Chip
                                        key={tag}
                                        size="small"
                                        label={tag}
                                        variant="outlined"
                                        sx={{
                                            borderRadius: '4px',
                                            height: 'auto',
                                            '& .MuiChip-label': { whiteSpace: 'normal' },
                                        }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    )}
                </Stack>
            </PageSection>

            <PageSection title="Collections" icon={<Folders size={20} />} accent="datatypes">
                {collectionIds.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No collections found.
                    </Typography>
                ) : (
                    <Stack
                        spacing={1.25}
                        sx={{
                            maxHeight: { md: 480 },
                            overflowY: 'auto',
                            pr: 0.5,
                        }}
                    >
                        {collectionIds.map((collectionId) => {
                            const details = collectionResources?.find(
                                (resource) => resource?.attributes.ID === collectionId
                            );
                            return (
                                <BossDBCollectionListItem
                                    key={collectionId}
                                    collectionId={collectionId}
                                    name={details?.attributes.Name}
                                />
                            );
                        })}
                    </Stack>
                )}
            </PageSection>
        </Stack>
    );
}

export default BossDBPageSidebar;
