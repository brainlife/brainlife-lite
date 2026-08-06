import Markdown from '@/components/Markdown/Markdown';
import PageSection from '@/components/PageSection';
import ProjectOverviewAccordionItemCitations from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemCitations';
import ProjectOverviewAccordionItemRelatedArticles from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemRelatedArticles';
import ProjectPageSidebar from '@/features/ProjectOverview/components/ProjectPageSidebar';
import ProjectPageStatsBar from '@/features/ProjectOverview/components/ProjectPageStatsBar';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FileText, Newspaper, Quote } from 'lucide-react';
import { useParams } from 'react-router-dom';
import ProjectPageHeader from './components/ProjectPageHeader';

const overviewPaddingSx = { pt: 2, pb: 6 };

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isError } = useQuery(projectQueries.detail(projectId));

    if (isError) {
        return (
            <Box sx={overviewPaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this project. Please try again.
                </Typography>
            </Box>
        );
    }

    if (!project) {
        return null;
    }

    const relatedArticleCount = project.relatedPapers?.length || 0;

    return (
        <Box sx={overviewPaddingSx}>
            <Box sx={{ mt: 1, mb: 3, backgroundColor: 'grey.100', p: 2, borderRadius: 2 }}>
                <ProjectPageHeader project={project} />
            </Box>

            <Grid container spacing={{ xs: 2, lg: 8 }} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={4}>
                        <PageSection title="ReadMe" icon={<FileText size={20} />} accent="projects">
                            {project.readme ? (
                                <Markdown markdown={project.readme} />
                            ) : (
                                <Typography variant="body2" color="text.secondary">
                                    No ReadMe
                                </Typography>
                            )}
                        </PageSection>

                        <PageSection
                            title="Citations"
                            description="The following were used to generate the data in this project. Please use the given citations to cite the Apps/Resources used."
                            icon={<Quote size={20} />}
                            accent="projects"
                        >
                            <ProjectOverviewAccordionItemCitations />
                        </PageSection>

                        <PageSection
                            title={`Related Articles (${relatedArticleCount})`}
                            description="Journals and articles related to this project based on name and description."
                            icon={<Newspaper size={20} />}
                            accent="projects"
                        >
                            <ProjectOverviewAccordionItemRelatedArticles project={project} />
                        </PageSection>
                    </Stack>
                </Grid>

                <Grid size={{ xs: 12, md: 4 }}>
                    <Box sx={{ position: { md: 'sticky' }, top: 16 }}>
                        <ProjectPageSidebar project={project} />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
}

export default ProjectOverview;
