import PageSection from '@/components/PageSection';
import { IBossDBCollection } from '@/models/BossDB.model';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import { ExternalLink, Tag, User } from 'lucide-react';
import { ReactNode } from 'react';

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

function BossDBPageSidebar({ collection }: { collection: IBossDBCollection }) {
    return (
        <Stack spacing={4}>
            <PageSection title="Details" icon={<User size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    <InfoRow label="Created">
                        {collection.date ? new Date(collection.date).toLocaleDateString() : 'N/A'}
                    </InfoRow>
                    <InfoRow label="Access">{collection.public ? 'Public' : 'Private'}</InfoRow>
                    {collection.brainloc && <InfoRow label="Brain Location">{collection.brainloc}</InfoRow>}
                    {collection.status && <InfoRow label="Status">{collection.status}</InfoRow>}
                </Stack>
            </PageSection>

            <PageSection title="Links" icon={<ExternalLink size={20} />} accent="datatypes">
                <Stack spacing={1}>
                    {collection.links?.map((link, idx) => (
                        <Link
                            key={idx}
                            href={link.url}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            {link.name}
                        </Link>
                    ))}
                    {collection.doi && (
                        <Link
                            href={collection.doi.startsWith('http') ? collection.doi : `https://doi.org/${collection.doi}`}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            DOI: {collection.doi}
                        </Link>
                    )}
                    <Link href="/public-datasets/bossdb/s3-browser" variant="body2">
                        Browse S3 Dataset
                    </Link>
                </Stack>
            </PageSection>

            {(collection.tags?.length > 0 || collection.dataTypes?.length > 0) && (
                <PageSection title="Tags & Types" icon={<Tag size={20} />} accent="datatypes">
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                        {collection.dataTypes?.map((dt, idx) => (
                            <Chip key={`dt-${idx}`} label={dt} size="small" color="success" variant="outlined" />
                        ))}
                        {collection.tags?.map((t, idx) => (
                            <Chip key={`tag-${idx}`} label={t} size="small" color="secondary" variant="outlined" />
                        ))}
                    </Box>
                </PageSection>
            )}
        </Stack>
    );
}

export default BossDBPageSidebar;
