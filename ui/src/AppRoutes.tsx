import { Navigate, Route, Routes } from 'react-router-dom';
import CreateProjectPage from './pages/CreateProjectPage';
import ErrorPage from './pages/ErrorPage';
import ProjectsPage from './pages/ProjectsPage';
import ProjectPage from './pages/ProjectPage';
import ProjectOverview from './components/Project/ProjectOverview/ProjectOverview';
import ProjectData from './components/Project/ProjectData/ProjectData';
import ProjectDataDatabase from './components/Project/ProjectData/ProjectDataDatabase';
import ProjectDataAutomations from './components/Project/ProjectData/ProjectDataAutomations';
import ProjectDataJobStatuses from './components/Project/ProjectData/ProjectDataJobStatuses';
import ProjectAnalysis from './components/Project/ProjectAnalysis';
import ProjectPublication from './components/Project/ProjectPublication';
import ProjectSettings from './components/Project/ProjectSettings';
import PublicProjects from './components/ProjectsPage/PublicProjects';
import MyProjects from './components/ProjectsPage/MyProjects';
import ProjectDataOverview from './components/Project/ProjectData/ProjectDataOverview';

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
                    <Route key="overview" path="overview" element={<ProjectOverview />} />,
                    <Route
                        key="data"
                        path="data"
                        element={<ProjectData />}
                        children={[
                            <Route key="overview" path="overview" element={<ProjectDataOverview />} />,
                            <Route key="database" path="database" element={<ProjectDataDatabase />} />,
                            <Route key="automations" path="automations" element={<ProjectDataAutomations />} />,
                            <Route key="jobs" path="jobs" element={<ProjectDataJobStatuses />} />,
                            <Route key="database-index" index element={<Navigate replace to="overview" />} />, // index acts as the default route
                        ]}
                    />,
                    <Route key="analysis" path="analysis" element={<ProjectAnalysis />} />,
                    <Route key="publication" path="publication" element={<ProjectPublication />} />,
                    <Route key="settings" path="settings" element={<ProjectSettings />} />,
                    <Route key="overview-index" index element={<Navigate replace to="overview" />} />, // index acts as the default route
                ]}
            />
            <Route path="/projects/new" element={<CreateProjectPage />} />
            <Route path="*" element={<ErrorPage />} />
        </Routes>
    );
}

export default AppRoutes;
