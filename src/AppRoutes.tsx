import { Box } from '@chakra-ui/react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppRoutesStyles from '@/AppRoutes.styles';
import CreateProjectPage from './CreateProject/CreateProjectPage';
import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectOverviewEdit from '@features/ProjectOverviewEdit/ProjectOverviewEdit';
import ProjectPage from '@features/Project/ProjectPage';
import ProjectPlayground from '@features/ProjectPlayground/ProjectPlayground';
import ProjectPublication from '@features/ProjectPublication/ProjectPublication';
import ProjectPublications from '@features/ProjectPublications/ProjectPublications';
import ProjectPublicationEdit from '@features/ProjectPublicationEdit/ProjectPublicationEdit';
import ProjectWorkflow from '@features/ProjectWorkflow/ProjectWorkflow';
import ProjectWorkflowAutomation from '@/features/ProjectWorkflow/components/ProjectWorkflowAutomation';
import ProjectWorkflowAutomations from '@/features/ProjectWorkflow/components/ProjectWorkflowAutomations';
import ProjectWorkflowAutomationsList from '@/features/ProjectWorkflow/components/ProjectWorkflowAutomationsList';
import ProjectWorkflowDatabase from '@/features/ProjectWorkflow/components/ProjectWorkflowDatabase';
import ProjectWorkflowJobStatuses from '@/features/ProjectWorkflow/components/ProjectWorkflowJobStatuses';
import ProjectWorkflowOverview from '@/features/ProjectWorkflow/components/ProjectWorkflowOverview';
import ProjectWorkflowParticipantInfo from '@/features/ProjectWorkflow/components/ProjectWorkflowParticipantInfo';
import MyProjects from '@features/Projects/components/MyProjects';
import ProjectsPage from '@features/Projects/ProjectsPage';
import PublicProjects from '@features/Projects/components/PublicProjects';
import ProjectPublicationNew from '@features/ProjectPublicationNew/ProjectPublicationNew';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to="/projects/myprojects" />} />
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
                path="/projects/:projectId/publications/:publicationId"
                element={
                    <Box margin={AppRoutesStyles.margin}>
                        <ProjectPublication />
                    </Box>
                }
            />
            <Route
                path="/projects/:projectId/workflow/automations/:automationId"
                element={<ProjectWorkflowAutomation />}
            />
            <Route path="/projects/:projectId/edit" element={<ProjectOverviewEdit />} />
            <Route
                path="/projects/:projectId/publications/:publicationId/edit"
                element={
                    <Box margin={AppRoutesStyles.margin}>
                        <ProjectPublicationEdit />
                    </Box>
                }
            />
            <Route
                path="/projects/:projectId/publications/new"
                element={
                    <Box margin={AppRoutesStyles.margin}>
                        <ProjectPublicationNew />
                    </Box>
                }
            />
            <Route
                path="/projects/:projectId"
                element={<ProjectPage />}
                children={[
                    <Route key="overview" index path="" element={<ProjectOverview />} />,
                    <Route
                        key="workflow"
                        path="workflow"
                        element={<ProjectWorkflow />}
                        children={[
                            <Route key="data-overview" index element={<ProjectWorkflowOverview />} />,
                            <Route
                                key="data-particippantinfo"
                                path="participantinfo"
                                element={<ProjectWorkflowParticipantInfo />}
                            />,
                            <Route key="database" path="database" element={<ProjectWorkflowDatabase />} />,
                            <Route
                                key="automations"
                                path="automations"
                                element={<ProjectWorkflowAutomations />}
                                children={[
                                    <Route key="automations-list" index element={<ProjectWorkflowAutomationsList />} />,
                                    <Route key="automations-id" element={<ProjectWorkflowAutomation />} />,
                                ]}
                            />,
                            <Route
                                key="automations-id"
                                path="automations/:automationId"
                                element={<ProjectWorkflowAutomation />}
                            />,
                            <Route key="jobs" path="jobs" element={<ProjectWorkflowJobStatuses />} />,
                        ]}
                    />,
                    <Route key="analysis" path="analysis" element={<ProjectAnalyses />} />,
                    <Route key="publications" path="publications" element={<ProjectPublications />} />,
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
