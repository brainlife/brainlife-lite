import OverviewLayout from '@/components/Layout/OverviewLayout';
import PageSection from '@/components/Layout/PageSection';
import Markdown from '@/components/Markdown/Markdown';
import ProjectOverviewAccordionItemCitations from '@/features/ProjectOverview/components/ProjectOverviewAccordionItemCitations';
import ProjectPageSidebar from '@/features/ProjectOverview/components/ProjectPageSidebar';
import ProjectDashboard from '@/features/ProjectDashboard/ProjectDashboard';
import ProjectOverviewBand from '@/features/ProjectDashboard/components/ProjectOverviewBand';
import { dashboardQueries } from '@/domains/dashboard/dashboardQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';

import { useParams } from 'react-router-dom';
import ProjectPageHeader from './components/ProjectPageHeader';

function ProjectOverview() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isError } = useQuery(projectQueries.detail(projectId));
    const summaryQuery = useQuery({ ...dashboardQueries.summary(projectId ?? ''), enabled: !!projectId });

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

    return (
        <OverviewLayout
            sx={{ pb: 4 }}
            header={<ProjectPageHeader project={project} />}
            beforeColumns={
                <ProjectOverviewBand
                    project={project}
                    summary={summaryQuery.data ?? null}
                    summaryLoading={summaryQuery.isPending}
                    summaryUnavailable={summaryQuery.isError}
                />
            }
            main={
                <>
                    {projectId && <ProjectDashboard projectId={projectId} />}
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
                </>
            }
            sidebar={<ProjectPageSidebar project={project} />}
        />
    );
}

export default ProjectOverview;
