import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectWorkflowData from '@/features/ProjectWorkflowData/ProjectWorkflowData';
import ProjectPage from '@features/Project/ProjectPage';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectOverviewEdit from '@features/ProjectOverviewEdit/ProjectOverviewEdit';
import ProjectPlayground from '@features/ProjectPlayground/ProjectPlayground';
import ProjectPublication from '@features/ProjectPublication/ProjectPublication';
import ProjectPublicationEdit from '@features/ProjectPublicationEdit/ProjectPublicationEdit';
import ProjectPublicationNew from '@features/ProjectPublicationNew/ProjectPublicationNew';
import ProjectPublications from '@features/ProjectPublications/ProjectPublications';
import MyProjects from '@features/Projects/components/MyProjects';
import PublicProjects from '@features/Projects/components/PublicProjects';
import ProjectsPage from '@features/Projects/ProjectsPage';
import ProjectWorkflow from '@features/ProjectWorkflow/ProjectWorkflow';
import ProjectWorkflowDataObjects from '@features/ProjectWorkflowData/components/ProjectWorkflowDataObjects';
import ProjectWorkflowDataSubjects from '@features/ProjectWorkflowData/components/ProjectWorkflowDataSubjects';
import { Navigate, Route, Routes } from 'react-router-dom';
import CreateProjectPage from '@/CreateProject/CreateProjectPage';
import ProjectWorkflowPipeline from '@features/ProjectWorkflowPipeline/ProjectWorkflowPipeline';
import ProjectWorkflowPipelines from '@features/ProjectWorkflowPipelines/ProjectWorkflowPipelines';
import AppsPage from './features/Apps/AppsPage';
import DatasetsPage from './features/Datasets/DatasetsPage';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to="/projects/myprojects" />} />
            <Route path="/apps" element={<AppsPage />} />
            <Route path="/datasets" element={<DatasetsPage />} />
            <Route
                path="/projects"
                element={<ProjectsPage />}
                children={[
                    <Route key="my-projects" path="/projects/myprojects" element={<MyProjects />} />,
                    <Route key="public-projects" path="/projects/public" element={<PublicProjects />} />,
                    <Route key="projects-index" index element={<Navigate replace to="/projects/myprojects" />} />,
                ]}
            />
            <Route path="/projects/:projectId/playground" element={<ProjectPlayground />} />

            <Route
                path="/projects/:projectId"
                element={<ProjectPage />}
                children={[
                    <Route key="overview" index path="" element={<ProjectOverview />} />,
                    <Route key="edit" path="edit" element={<ProjectOverviewEdit />} />,
                    <Route key="workflow" path="workflow" element={<ProjectWorkflow />} />,
                    <Route
                        key="workflow-data"
                        path="workflow/data"
                        element={<ProjectWorkflowData />}
                        children={[
                            <Route
                                key="workflow-data-objects"
                                path="objects"
                                element={<ProjectWorkflowDataObjects />}
                            />,
                            <Route
                                key="workflow-data-subjects"
                                path="subjects"
                                element={<ProjectWorkflowDataSubjects />}
                            />,
                            <Route key="workflow-data-index" index element={<Navigate replace to="objects" />} />,
                        ]}
                    />,
                    <Route key="workflow-pipelines" path="workflow/pipelines" element={<ProjectWorkflowPipelines />} />,
                    <Route
                        key="workflow-pipeline"
                        path="workflow/pipelines/:pipelineId"
                        element={<ProjectWorkflowPipeline />}
                    />,
                    <Route key="analysis" path="analysis" element={<ProjectAnalyses />} />,
                    <Route key="publications" path="publications" element={<ProjectPublications />} />,
                    <Route
                        key="publication-edit"
                        path="publications/:publicationId/edit"
                        element={<ProjectPublicationEdit />}
                    />,
                    <Route key="publication-new" path="publications/new" element={<ProjectPublicationNew />} />,
                    <Route key="publication" path="publications/:publicationId" element={<ProjectPublication />} />,
                ]}
            />
            <Route path="/projects/new" element={<CreateProjectPage />} />
            <Route path="/notallowed" element={<ErrorPageNotAllowed />} />
            <Route path="/notfound" element={<ErrorPageNotFound />} />
            <Route path="*" element={<ErrorPageNotFound />} />
        </Routes>
    );
}

export default AppRoutes;
