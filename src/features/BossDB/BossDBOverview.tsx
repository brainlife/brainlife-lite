import Markdown from '@/components/Markdown/Markdown';
import PageSection from '@/components/PageSection';
import { VersionField } from '@/features/DANDI/components/DANDIMetadataFields';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { IBossDBPublication } from '@/models/BossDB.model';
import { Box, Button, Divider, Grid, Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlignLeft, BookOpen, FileText } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import BossDBContributors from './components/BossDBContributors';
import BossDBPageHeader from './components/BossDBPageHeader';
import BossDBPageSidebar from './components/BossDBPageSidebar';
import { useBossDBNavigation } from './contexts/BossDBNavigationContext';

const overviewPaddingSx = { pt: 2, pb: 6 };

function doiHref(doi: string) {
    if (/^https?:\/\//i.test(doi)) return doi;
    return `https://doi.org/${doi.replace(/^doi:/i, '')}`;
}

function publicationHref(publication: IBossDBPublication) {
    if (publication.url) return publication.url;
    if (!publication.DOI) return undefined;
    return doiHref(publication.DOI);
}

function BossDBOverview() {
    const { identifier } = useBossDBNavigation();
    const { data: collection, isError } = useQuery(bossDBQueries.detail(identifier));
    const { data: projectMetadata } = useQuery(bossDBQueries.projectMetadata(collection?.id));
    const license = projectMetadata?.attributes.License;
    const licenseHref = license?.Rights_URI?.startsWith('http') ? license.Rights_URI : undefined;
    const about = (collection?.description ?? [])
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
        .join('\n\n');
    const publications = collection?.publications ?? [];

    if (isError) {
        return (
            <Box sx={overviewPaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this collection. Please try again.
                </Typography>
                <Button component={RouterLink} to="/public-datasets/bossdb" size="small" sx={{ mt: 1 }}>
                    Back to BossDB
                </Button>
            </Box>
        );
    }

    if (!collection) {
        return null;
    }

    return (
        <Box sx={overviewPaddingSx}>
            <Box sx={{ mb: 3.5 }}>
                <BossDBPageHeader collection={collection} />
                <Divider sx={{ my: 3 }} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        <PageSection title="Overview" icon={<FileText size={20} />} accent="datatypes">
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Name">{collection.name}</VersionField>
                                </Grid>
                                {collection.doi && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <VersionField label="DOI">
                                            <Link href={doiHref(collection.doi)} target="_blank" rel="noreferrer">
                                                {collection.doi}
                                            </Link>
                                        </VersionField>
                                    </Grid>
                                )}
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Identifier">{collection.id}</VersionField>
                                </Grid>
                                {license?.Rights && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <VersionField label="License">
                                            {licenseHref ? (
                                                <Link href={licenseHref} target="_blank" rel="noreferrer">
                                                    {license.Rights}
                                                </Link>
                                            ) : (
                                                license.Rights
                                            )}
                                        </VersionField>
                                    </Grid>
                                )}
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Experiments">
                                        {(collection.experiments?.length ?? 0).toLocaleString()}
                                    </VersionField>
                                </Grid>
                                {collection.date && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <VersionField label="Created">
                                            {new Date(collection.date).toLocaleDateString()}
                                        </VersionField>
                                    </Grid>
                                )}
                            </Grid>
                        </PageSection>

                        {publications.length > 0 && (
                            <PageSection title="Publications" icon={<BookOpen size={20} />} accent="datatypes">
                                <Stack spacing={1.75}>
                                    {publications.map((publication, index) => {
                                        const href = publicationHref(publication);
                                        const title =
                                            publication.name || publication.citationName || href || 'Publication';

                                        return (
                                            <Box key={`${publication.name}-${publication.DOI}-${index}`}>
                                                <Typography variant="body2" fontWeight={600}>
                                                    {href ? (
                                                        <Link href={href} target="_blank" rel="noreferrer">
                                                            {title}
                                                        </Link>
                                                    ) : (
                                                        title
                                                    )}
                                                </Typography>
                                                {publication.authors?.length > 0 && (
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        display="block"
                                                    >
                                                        {publication.authors.join(', ')}
                                                    </Typography>
                                                )}
                                                {publication.DOI && (
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        display="block"
                                                    >
                                                        {publication.DOI}
                                                    </Typography>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Stack>
                            </PageSection>
                        )}

                        {about && (
                            <PageSection title="About" icon={<AlignLeft size={20} />} accent="datatypes">
                                <Box sx={{ typography: 'body2', color: 'text.secondary' }}>
                                    <Markdown markdown={about} />
                                </Box>
                            </PageSection>
                        )}

                        <BossDBContributors
                            contributors={projectMetadata?.attributes.Contributors}
                            creator={projectMetadata?.attributes.Creator}
                        />
                    </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <BossDBPageSidebar collection={collection} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default BossDBOverview;
