import Markdown from '@/components/Markdown/Markdown';
import PageSection from '@/components/Layout/PageSection';
import ProjectOverviewAccordionItemCitations from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemCitations';
import ProjectOverviewAccordionItemRelatedArticles from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemRelatedArticles';
import ProjectPageSidebar from '@/features/ProjectOverview/components/ProjectPageSidebar';
import { projectQueries } from '@/hooks/projectQueries';
import { Box, Grid, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { useParams } from 'react-router-dom';
import ProjectPageHeader from './components/ProjectPageHeader';

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isError } = useQuery(projectQueries.detail(projectId));

    if (isError) {
        return (
            <Typography color="error" variant="body2">
                There was an error loading this project. Please try again.
            </Typography>
        );
    }

    if (!project) {
        return null;
    }

    const relatedArticleCount = project.relatedPapers?.length || 0;

    return (
        <Stack gap={2} pb={4}>
            <ProjectPageHeader project={project} />

            <Grid container spacing={2} alignItems="flex-start">
                <Grid size={{ xs: 12, md: 8 }} sx={{ minWidth: 0 }}>
                    <Stack spacing={2}>
                        <PageSection title="ReadMe">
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
                        >
                            <ProjectOverviewAccordionItemCitations />
                        </PageSection>

                        <PageSection
                            title={`Related Articles (${relatedArticleCount})`}
                            description="Journals and articles related to this project based on name and description."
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
        </Stack>
    );
}

export default ProjectOverview;
