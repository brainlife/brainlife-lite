import OverviewLayout from '@/components/Layout/OverviewLayout';
import PageSection from '@/components/Layout/PageSection';
import Markdown from '@/components/Markdown/Markdown';
import ProjectOverviewAccordionItemCitations from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemCitations';
import ProjectOverviewAccordionItemRelatedArticles from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemRelatedArticles';
import ProjectPageSidebar from '@/features/ProjectOverview/components/ProjectPageSidebar';
import ProjectDashboard from '@/features/ProjectDashboard/ProjectDashboard';
import { projectQueries } from '@/hooks/projectQueries';
import { Typography } from '@mui/material';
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
        <OverviewLayout
            sx={{ pb: 4 }}
            header={<ProjectPageHeader project={project} />}
            beforeColumns={projectId && <ProjectDashboard projectId={projectId} />}
            main={
                <>
                    <PageSection title="About">
                        {project.readme ? (
                            <Markdown markdown={project.readme} />
                        ) : (
                            <Typography variant="body2" color="text.secondary">
                                No about available.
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
                </>
            }
            sidebar={<ProjectPageSidebar project={project} />}
        />
    );
}

export default ProjectOverview;
