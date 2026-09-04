import AppRoutesStyles from '@/AppRoutes.styles';
import bossdbLogo from '@/assets/bossdb.png';
import dandiLogo from '@/assets/dandi.png';
import emberLogo from '@/assets/ember.png';
import { Box, Button, Grid, Link, Paper, Stack, Typography } from '@mui/material';
import { ExternalLink, LibraryBig } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

type PublicDatasetSource = {
    title: string;
    description: string;
    browsePath: string;
    browseLabel: string;
    repositoryUrl?: string;
    repositoryLabel?: string;
    logo: { type: 'image'; src: string; alt: string } | { type: 'icon' };
};

const PUBLIC_DATASET_SOURCES: PublicDatasetSource[] = [
    {
        title: 'Dataset Library',
        description:
            'Curated public dataset collections available through Brainlife. Import data into your projects for processing and analysis.',
        browsePath: '/public-datasets/library',
        browseLabel: `Browse brainlife's dataset library`,
        logo: { type: 'icon' },
    },
    {
        title: 'DANDI',
        description:
            'Distributed Archives for Neurophysiology Data Integration. Explore and share cellular-level neurophysiology datasets.',
        browsePath: '/public-datasets/dandi',
        browseLabel: 'Browse DANDI',
        repositoryUrl: 'https://dandiarchive.org',
        repositoryLabel: 'dandiarchive.org',
        logo: { type: 'image', src: dandiLogo, alt: 'DANDI' },
    },
    {
        title: 'BossDB',
        description:
            'Brain Observatory Storage Service for large-scale neuroscience imaging and connectomics data hosted on open cloud storage.',
        browsePath: '/public-datasets/bossdb',
        browseLabel: 'Browse BossDB',
        repositoryUrl: 'https://bossdb.org',
        repositoryLabel: 'bossdb.io',
        logo: { type: 'image', src: bossdbLogo, alt: 'BossDB' },
    },
    {
        title: 'EMBER',
        description:
            'EMBER Archive provides FAIR neurophysiology datasets with DANDI-compatible access for discovery, visualization, and reuse.',
        browsePath: '/public-datasets/ember',
        browseLabel: 'Browse EMBER',
        repositoryUrl: 'https://emberarchive.org',
        repositoryLabel: 'emberarchive.org',
        logo: { type: 'image', src: emberLogo, alt: 'EMBER' },
    },
];

const sectionPaperSx = {
    width: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    p: { xs: 3, md: 4 },
    border: '1px solid',
    borderColor: 'divider',
    borderTop: '2px solid',
    borderTopColor: 'primary.light',
    minWidth: 0,
} as const;

function PublicDatasetLogo({ logo }: { logo: PublicDatasetSource['logo'] }) {
    if (logo.type === 'image') {
        return (
            <Box
                component="img"
                src={logo.src}
                alt={logo.alt}
                sx={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    objectFit: 'cover',
                }}
            />
        );
    }

    return (
        <Box
            sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: 'secondary.light',
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            <LibraryBig size={36} strokeWidth={1.75} />
        </Box>
    );
}

function PublicDatasets() {
    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Stack spacing={1} sx={{ mb: 5, maxWidth: 720 }}>
                <Typography variant="h5" color="primary.main" fontWeight={700}>
                    Public Datasets
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    Discover and browse publicly available neuroscience datasets from partner archives and the Brainlife
                    library.
                </Typography>
            </Stack>

            <Grid container spacing={{ xs: 3, md: 4 }} sx={{ alignItems: { xs: 'flex-start', sm: 'stretch' } }}>
                {PUBLIC_DATASET_SOURCES.map((source) => (
                    <Grid key={source.title} size={{ xs: 12, sm: 6, xl: 3 }} sx={{ display: 'flex', minWidth: 0 }}>
                        <Paper elevation={0} sx={sectionPaperSx}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
                                <Stack spacing={3}>
                                    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
                                        <PublicDatasetLogo logo={source.logo} />
                                    </Box>

                                    <Stack spacing={1.5} sx={{ textAlign: 'center', px: { xs: 0, md: 1 } }}>
                                        <Typography variant="h6" color="primary.main" fontWeight={600}>
                                            {source.title}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                                            {source.description}
                                        </Typography>
                                    </Stack>

                                    <Box
                                        sx={{
                                            minHeight: 24,
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                        }}
                                    >
                                        {source.repositoryUrl && source.repositoryLabel && (
                                            <Link
                                                href={source.repositoryUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                underline="hover"
                                                sx={{
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: 0.75,
                                                    typography: 'body2',
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {source.repositoryLabel}
                                                <ExternalLink size={16} />
                                            </Link>
                                        )}
                                    </Box>
                                </Stack>

                                <Box sx={{ mt: 'auto', pt: 3, display: 'flex', justifyContent: 'center' }}>
                                    <Button
                                        component={RouterLink}
                                        to={source.browsePath}
                                        variant="contained"
                                        disableElevation
                                        size="medium"
                                        sx={{ px: 3, textAlign: 'center', minWidth: '100%', minHeight: 60 }}
                                    >
                                        {source.browseLabel}
                                    </Button>
                                </Box>
                            </Box>
                        </Paper>
                    </Grid>
                ))}
            </Grid>
        </Box>
    );
}

export default PublicDatasets;
