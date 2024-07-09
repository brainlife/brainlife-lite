import { Box } from '@chakra-ui/react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppRoutesStyles from './AppRoutes.styles';
import CreateProjectPage from './CreateProject/CreateProjectPage';
import ErrorPageNotAllowed from './ErrorPageNotAllowed';
import ErrorPageNotFound from './ErrorPageNotFound';
import ProjectAnalyses from './Project/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from './Project/ProjectOverview/ProjectOverview';
import ProjectEdit from './Project/ProjectOverviewEdit/ProjectEdit';
import ProjectPage from './Project/ProjectPage';
import ProjectPlayground from './Project/ProjectPlayground/ProjectPlayground';
import ProjectPublication from './Project/ProjectPublication/ProjectPublication';
import ProjectPublications from './Project/ProjectPublication/ProjectPublications';
import ProjectPublicationEdit from './Project/ProjectPublicationEdit/ProjectPublicationEdit';
import ProjectSettings from './Project/ProjectSettings';
import ProjectWorkflow from './Project/ProjectWorkflow/ProjectWorkflow';
import ProjectWorkflowAutomation from './Project/ProjectWorkflow/ProjectWorkflowAutomation';
import ProjectWorkflowAutomations from './Project/ProjectWorkflow/ProjectWorkflowAutomations';
import ProjectWorkflowAutomationsList from './Project/ProjectWorkflow/ProjectWorkflowAutomationsList';
import ProjectWorkflowData from './Project/ProjectWorkflow/ProjectWorkflowData/ProjectWorkflowData';
import ProjectWorkflowJobStatuses from './Project/ProjectWorkflow/ProjectWorkflowJobStatuses';
import ProjectWorkflowOverview from './Project/ProjectWorkflow/ProjectWorkflowOverview';
import ProjectWorkflowParticipantInfo from './Project/ProjectWorkflow/ProjectWorkflowParticipantInfo';
import MyProjects from './Projects/MyProjects';
import ProjectsPage from './Projects/ProjectsPage';
import PublicProjects from './Projects/PublicProjects';
import ProjectPublicationNew from './Project/ProjectPublicationEdit/ProjectPublicationNew';
import Guard from './components/Guard';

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
            <Route path="/projects/:projectId/edit" element={<ProjectEdit />} />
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
                            <Route key="database" path="database" element={<ProjectWorkflowData />} />,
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
                    <Route key="settings" path="settings" element={<ProjectSettings />} />,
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
