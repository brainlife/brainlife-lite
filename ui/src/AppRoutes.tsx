import { Navigate, Route, Routes } from 'react-router-dom';
import ProjectAnalysis from './components/Project/ProjectAnalyses/ProjectAnalysis';
import ProjectOverview from './components/Project/ProjectOverview/ProjectOverview';
import ProjectPreprocess from './components/Project/ProjectPreprocess/ProjectPreprocess';
import ProjectPreprocessAutomation from './components/Project/ProjectPreprocess/ProjectPreprocessAutomation';
import ProjectPreprocessAutomations from './components/Project/ProjectPreprocess/ProjectPreprocessAutomations';
import ProjectPreprocessAutomationsList from './components/Project/ProjectPreprocess/ProjectPreprocessAutomationsList';
import ProjectPreprocessDatabase from './components/Project/ProjectPreprocess/ProjectPreprocessDatabase';
import ProjectPreprocessJobStatuses from './components/Project/ProjectPreprocess/ProjectPreprocessJobStatuses';
import ProjectPreprocessOverview from './components/Project/ProjectPreprocess/ProjectPreprocessOverview';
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
            <Route
                path="/projects/:projectId"
                element={<ProjectPage />}
                children={[
                    <Route key="overview" index path="" element={<ProjectOverview />} />,
                    <Route
                        key="preprocess"
                        path="preprocess"
                        element={<ProjectPreprocess />}
                        children={[
                            <Route key="data-overview" index element={<ProjectPreprocessOverview />} />,
                            <Route key="database" path="database" element={<ProjectPreprocessDatabase />} />,
                            <Route
                                key="automations"
                                path="automations"
                                element={<ProjectPreprocessAutomations />}
                                children={[
                                    <Route
                                        key="automations-list"
                                        index
                                        element={<ProjectPreprocessAutomationsList />}
                                    />,
                                    <Route key="automations-id" element={<ProjectPreprocessAutomation />} />,
                                ]}
                            />,
                            <Route
                                key="automations-id"
                                path="automations/:automationId"
                                element={<ProjectPreprocessAutomation />}
                            />,
                            <Route key="jobs" path="jobs" element={<ProjectPreprocessJobStatuses />} />,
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
