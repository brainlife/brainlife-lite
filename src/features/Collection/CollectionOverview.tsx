import { LICENSE_OPTIONS } from '@/components/DisplayLicenseInfo/DisplayLicenseInfo.types';
import Markdown from '@/components/Markdown/Markdown';
import PageSection from '@/components/PageSection';
import { VersionField } from '@/features/DANDI/components/DANDIMetadataFields';
import { useCollectionNavigation } from '@/features/Collections/contexts/CollectionNavigationContext';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import { Box, Button, Divider, Grid, Link, Stack, Typography } from '@mui/material';
import { AlignLeft, ExternalLink, FileText, HandCoins, Scale } from 'lucide-react';
import CollectionPageHeader from './components/CollectionPageHeader';
import CollectionPageSidebar from './components/CollectionPageSidebar';

const overviewPaddingSx = { pt: 2, pb: 6 };

function doiHref(doi: string) {
    return `https://doi.org/${doi.replace(/^doi:/i, '')}`;
}

function absoluteUrl(url: string) {
    return url.startsWith('//') ? `https:${url}` : url;
}

function CollectionOverview() {
    const { collectionId, goToLibrary } = useCollectionNavigation();
    const { data: collection, isError } = useGetDataladCollectionById(collectionId);
    const licenseId = collection?.dataset_description?.License;
    const license = LICENSE_OPTIONS.find((option) => option.id === licenseId?.toLocaleLowerCase());
    const acknowledgements = (collection?.dataset_description?.Acknowledgements || []).filter(
        (item) => item.length > 0
    );
    const doi = collection?.dataset_description?.DatasetDOI;
    const licenseName = license?.label.split(' - ')[0];
    const licenseDetail = license?.label.includes(' - ') ? license.label.split(' - ').slice(1).join(' - ') : undefined;

    if (isError) {
        return (
            <Box sx={overviewPaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this collection. Please try again.
                </Typography>
                <Button size="small" sx={{ mt: 1 }} onClick={goToLibrary}>
                    Back to Dataset Library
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
                <CollectionPageHeader collection={collection} />
                <Divider sx={{ my: 3 }} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        <PageSection title="Overview" icon={<FileText size={20} />} accent="datatypes">
                            <Grid container spacing={2}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Name">
                                        {collection.dataset_description?.Name || 'Untitled'}
                                    </VersionField>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Path">{collection.path}</VersionField>
                                </Grid>
                                {doi && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <VersionField label="DOI">
                                            <Link href={doiHref(doi)} target="_blank" rel="noreferrer">
                                                {doi.replace(/^doi:/i, '')}
                                            </Link>
                                        </VersionField>
                                    </Grid>
                                )}
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Version">{collection.version || 'Default'}</VersionField>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Subjects">
                                        {(collection.stats?.subjects || 0).toLocaleString()}
                                    </VersionField>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <VersionField label="Sessions">
                                        {(collection.stats?.sessions || 0).toLocaleString()}
                                    </VersionField>
                                </Grid>
                                {collection.create_date && (
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <VersionField label="Created">
                                            {new Date(collection.create_date).toLocaleDateString()}
                                        </VersionField>
                                    </Grid>
                                )}
                            </Grid>
                        </PageSection>

                        <PageSection title="About" icon={<AlignLeft size={20} />} accent="datatypes">
                            {collection.README ? (
                                <Box sx={{ typography: 'body2', color: 'text.secondary' }}>
                                    <Markdown markdown={collection.README} />
                                </Box>
                            ) : (
                                <Typography variant="body2" color="warning.main">
                                    No about section
                                </Typography>
                            )}
                        </PageSection>

                        <PageSection title="License" icon={<Scale size={20} />} accent="datatypes">
                            {license ? (
                                <Stack spacing={1.5}>
                                    <Stack direction="row" spacing={1.5} alignItems="center">
                                        {license.imageURL ? (
                                            <Box
                                                component="img"
                                                alt=""
                                                src={absoluteUrl(license.imageURL)}
                                                sx={{ height: 31, width: 'auto', display: 'block', flexShrink: 0 }}
                                            />
                                        ) : null}
                                        <Stack spacing={0.25} sx={{ minWidth: 0 }}>
                                            <Typography variant="subtitle2" component="p">
                                                {licenseName}
                                            </Typography>
                                            {licenseDetail ? (
                                                <Typography variant="body2" color="text.secondary">
                                                    {licenseDetail}
                                                </Typography>
                                            ) : null}
                                        </Stack>
                                    </Stack>
                                    <Typography variant="body2" color="text.secondary">
                                        {license.description}
                                    </Typography>
                                    {license.link ? (
                                        <Typography
                                            component="a"
                                            href={absoluteUrl(license.link)}
                                            target="_blank"
                                            rel="noreferrer"
                                            variant="body2"
                                            sx={{
                                                alignSelf: 'flex-start',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: 0.5,
                                                color: 'primary.main',
                                                fontWeight: 600,
                                                textDecoration: 'none',
                                                '&:hover': { textDecoration: 'underline' },
                                            }}
                                        >
                                            View license
                                            <ExternalLink size={14} />
                                        </Typography>
                                    ) : null}
                                </Stack>
                            ) : licenseId ? (
                                <Typography variant="body2">{licenseId}</Typography>
                            ) : (
                                <Typography variant="body2" color="warning.main">
                                    No license
                                </Typography>
                            )}
                        </PageSection>

                        <PageSection title="Acknowledgements" icon={<HandCoins size={20} />} accent="datatypes">
                            {acknowledgements.length === 0 ? (
                                <Typography variant="body2" color="warning.main">
                                    No acknowledgements
                                </Typography>
                            ) : (
                                <Stack spacing={1}>
                                    {acknowledgements.map((acknowledgement) => (
                                        <Typography key={acknowledgement} variant="body2" color="text.secondary">
                                            {acknowledgement}
                                        </Typography>
                                    ))}
                                </Stack>
                            )}
                        </PageSection>
                    </Stack>
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <CollectionPageSidebar collection={collection} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default CollectionOverview;
