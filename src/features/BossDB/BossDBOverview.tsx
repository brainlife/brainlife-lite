import PageSection from '@/components/PageSection';
import Markdown from '@/components/Markdown/Markdown';
import { IBossDBCollection } from '@/models/BossDB.model';
import { Box, Button, Divider, Grid, Link, Stack, Typography } from '@mui/material';
import { BookOpen, FileText } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import BossDBPageHeader from './components/BossDBPageHeader';
import BossDBPageSidebar from './components/BossDBPageSidebar';

const overviewPaddingSx = { pt: 2, pb: 6 };

function BossDBOverview({ collection }: { collection: IBossDBCollection }) {
    if (!collection) {
        return (
            <Box sx={overviewPaddingSx}>
                <Typography color="error" variant="body2">
                    Collection details not found.
                </Typography>
                <Button component={RouterLink} to="/public-datasets/bossdb" size="small" sx={{ mt: 1 }}>
                    Back to BossDB
                </Button>
            </Box>
        );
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
                        <PageSection title="Description" icon={<FileText size={20} />} accent="datatypes">
                            <Stack spacing={1.5}>
                                {collection.description && collection.description.length > 0 ? (
                                    collection.description.map((para, idx) => (
                                        <Box key={idx} sx={{ typography: 'body2', color: 'text.secondary' }}>
                                            <Markdown markdown={para} />
                                        </Box>
                                    ))
                                ) : (
                                    <Box sx={{ typography: 'body2', color: 'text.secondary' }}>
                                        <Markdown markdown={collection.blurb || 'No detailed description available.'} />
                                    </Box>
                                )}
                            </Stack>
                        </PageSection>

                        {collection.publications && collection.publications.length > 0 && (
                            <PageSection title="Publications" icon={<BookOpen size={20} />} accent="datatypes">
                                <Stack spacing={2}>
                                    {collection.publications.map((pub, idx) => (
                                        <Box key={idx}>
                                            <Typography variant="subtitle2" fontWeight="bold">
                                                {pub.name || pub.citationName || `Publication ${idx + 1}`}
                                            </Typography>
                                            {pub.authors && pub.authors.length > 0 && (
                                                <Typography variant="caption" color="text.secondary" display="block">
                                                    Authors: {pub.authors.join(', ')}
                                                </Typography>
                                            )}
                                            {pub.url && (
                                                <Link href={pub.url} target="_blank" rel="noreferrer" variant="caption">
                                                    {pub.url}
                                                </Link>
                                            )}
                                        </Box>
                                    ))}
                                </Stack>
                            </PageSection>
                        )}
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
