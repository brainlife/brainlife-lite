import { Navigate, Route, Routes } from 'react-router-dom';
import ProjectAnalysis from './components/Project/ProjectAnalyses/ProjectAnalysis';
import ProjectOverview from './components/Project/ProjectOverview/ProjectOverview';
import ProjectWorkflow from './components/Project/ProjectWorkflow/ProjectWorkflow';
import ProjectWorkflowAutomation from './components/Project/ProjectWorkflow/ProjectWorkflowAutomation';
import ProjectWorkflowAutomations from './components/Project/ProjectWorkflow/ProjectWorkflowAutomations';
import ProjectWorkflowDatabase from './components/Project/ProjectWorkflow/ProjectWorkflowDatabase';
import ProjectWorkflowJobStatuses from './components/Project/ProjectWorkflow/ProjectWorkflowJobStatuses';
import ProjectWorkflowOverview from './components/Project/ProjectWorkflow/ProjectWorkflowOverview';
import BaseProjectPublication from './components/Project/ProjectPublication/BaseProjectPublication';
import ProjectSettings from './components/Project/ProjectSettings';
import MyProjects from './components/ProjectsPage/MyProjects';
import PublicProjects from './components/ProjectsPage/PublicProjects';
import CreateProjectPage from './pages/CreateProjectPage';
import ErrorPage from './pages/ErrorPage';
import ProjectPage from './pages/ProjectPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPublications from './components/Project/ProjectPublication/ProjectPublications';
import ProjectPublication from './components/Project/ProjectPublication/ProjectPublication';
import ProjectWorkflowAutomationsList from './components/Project/ProjectWorkflow/ProjectWorkflowAutomationsList';
import ProjectPlayground from './components/Project/ProjectPlayground/ProjectPlayground';
import { Box } from '@chakra-ui/react';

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
                path="/projects/:projectId/workflow/automations/:automationId"
                element={
                    <Box style={{}}>
                        <ProjectWorkflowAutomation />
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
                    <Route key="analysis" path="analysis" element={<ProjectAnalysis />} />,
                    <Route
                        key="base-publication"
                        path="publications"
                        element={<BaseProjectPublication />}
                        children={[
                            <Route key="publications-list" index element={<ProjectPublications />} />,
                            <Route key="publication" path=":publicationId" element={<ProjectPublication />} />,
                        ]}
                    />,
                    <Route key="settings" path="settings" element={<ProjectSettings />} />,
                ]}
            />
            <Route path="/projects/new" element={<CreateProjectPage />} />
            <Route path="*" element={<ErrorPage />} />
        </Routes>
    );
}

export default AppRoutes;
