import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectWorkflowData from '@/features/ProjectWorkflowData/ProjectWorkflowData';
import ProjectPage from '@features/Project/ProjectPage';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectOverviewEdit from '@features/ProjectOverviewEdit/ProjectOverviewEdit';
import ProjectPublication from '@features/ProjectPublication/ProjectPublication';
import ProjectPublicationEdit from '@features/ProjectPublicationEdit/ProjectPublicationEdit';
import ProjectPublicationNew from '@features/ProjectPublicationNew/ProjectPublicationNew';
import ProjectPublications from '@features/ProjectPublications/ProjectPublications';
import MyProjects from '@features/Projects/components/MyProjects';
import PublicProjects from '@features/Projects/components/PublicProjects';
import ProjectsPage from '@features/Projects/ProjectsPage';
import ProjectWorkflow from '@features/ProjectWorkflow/ProjectWorkflow';
import { Navigate, Route, Routes } from 'react-router-dom';
import CreateProjectPage from '@/CreateProject/CreateProjectPage';
import ProjectWorkflowProcessing from '@/features/ProjectWorkflowProcessing/ProjectWorkflowProcessing';
import AppsPage from './features/Apps/AppsPage';
import CollectionsPage from './features/Collections/CollectionsPage';
import DataSubjects from './features/ProjectWorkflowData/components/DataSubjects';
import DataObjects from './features/ProjectWorkflowData/components/DataObjects';
import ProjectWorkflowPlaygroundList from './features/ProjectWorkflowProcessing/components/ProjectWorkflowPlaygroundList';
import ProjectWorkflowPlayground from './features/ProjectWorkflowPlayground/ProjectWorkflowPlayground';
import ProjectWorkflowPipeline from './features/ProjectWorkflowPipeline/ProjectWorkflowPipeline';
import CollectionPage from './features/Collection/CollectionPage';
import CollectionPageInfo from './features/Collection/components/CollectionPageInfo';
import CollectionPageData from './features/Collection/components/CollectionPageData';
import { ChakraProvider } from '@chakra-ui/react';
import theme from './theme';
import { ThemeProvider } from '@mui/material';
import themeMui from './themeMui';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to="/projects/myprojects" />} />
            <Route
                path="/apps"
                element={
                    <ChakraProvider theme={theme}>
                        <AppsPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/collections"
                element={
                    <ChakraProvider theme={theme}>
                        <CollectionsPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/collections/:collectionId"
                element={
                    <ChakraProvider theme={theme}>
                        <CollectionPage />
                    </ChakraProvider>
                }
                children={[
                    <Route key="info" path="/collections/:collectionId/info" element={<CollectionPageInfo />} />,
                    <Route key="data" path="/collections/:collectionId/data" element={<CollectionPageData />} />,
                    <Route key="collections-index" index element={<Navigate replace to="info" />} />,
                ]}
            />
            <Route
                path="/projects"
                element={
                    <ChakraProvider theme={theme}>
                        <ProjectsPage />
                    </ChakraProvider>
                }
                children={[
                    <Route key="my-projects" path="/projects/myprojects" element={<MyProjects />} />,
                    <Route key="public-projects" path="/projects/public" element={<PublicProjects />} />,
                    <Route key="projects-index" index element={<Navigate replace to="/projects/myprojects" />} />,
                ]}
            />

            <Route
                path="/projects/:projectId"
                element={
                    <ThemeProvider theme={themeMui}>
                        <ProjectPage />
                    </ThemeProvider>
                }
                children={[
                    <Route key="overview" index path="overview" element={<ProjectOverview />} />,
                    <Route key="edit" path="edit" element={<ProjectOverviewEdit />} />,
                    <Route key="workflow" path="workflow" element={<ProjectWorkflow />} />,
                    <Route
                        key="workflow-data"
                        path="workflow/data"
                        element={<ProjectWorkflowData />}
                        children={[
                            <Route key="workflow-data-objects" path="objects" element={<DataObjects />} />,
                            <Route key="workflow-data-subjects" path="subjects" element={<DataSubjects />} />,
                            <Route key="workflow-data-index" index element={<Navigate replace to="objects" />} />,
                        ]}
                    />,
                    <Route
                        key="workflow-processing"
                        path="workflow/processing"
                        element={<ProjectWorkflowProcessing />}
                        children={[
                            <Route
                                key="workflow-processing-playground"
                                path="playground"
                                element={<ProjectWorkflowPlaygroundList />}
                            />,
                            <Route
                                key="workflow-processing-pipeline"
                                path="pipeline"
                                element={<ProjectWorkflowPipeline />}
                            />,
                            <Route
                                key="workflow-processing-index"
                                index
                                element={<Navigate replace to="playground" />}
                            />,
                        ]}
                    />,
                    <Route
                        key="workflow-pipeline"
                        path="workflow/processing/playground/:playgroundId"
                        element={<ProjectWorkflowPlayground />}
                    />,
                    <Route
                        key="analysis"
                        path="analysis"
                        element={
                            <ChakraProvider theme={theme}>
                                <ProjectAnalyses />
                            </ChakraProvider>
                        }
                    />,
                    <Route
                        key="publications"
                        path="publications"
                        element={
                            <ChakraProvider theme={theme}>
                                <ProjectPublications />
                            </ChakraProvider>
                        }
                    />,
                    <Route
                        key="publication-edit"
                        path="publications/:publicationId/edit"
                        element={
                            <ChakraProvider theme={theme}>
                                <ProjectPublicationEdit />
                            </ChakraProvider>
                        }
                    />,
                    <Route
                        key="publication-new"
                        path="publications/new"
                        element={
                            <ChakraProvider theme={theme}>
                                <ProjectPublicationNew />
                            </ChakraProvider>
                        }
                    />,
                    <Route
                        key="publication"
                        path="publications/:publicationId"
                        element={
                            <ChakraProvider theme={theme}>
                                <ProjectPublication />
                            </ChakraProvider>
                        }
                    />,
                    <Route key="project-index" index element={<Navigate replace to="overview" />} />,
                ]}
            />
            <Route
                path="/projects/new"
                element={
                    <ChakraProvider theme={theme}>
                        <CreateProjectPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/notallowed"
                element={
                    <ChakraProvider theme={theme}>
                        <ErrorPageNotAllowed />
                    </ChakraProvider>
                }
            />
            <Route
                path="/notfound"
                element={
                    <ChakraProvider theme={theme}>
                        <ErrorPageNotFound />
                    </ChakraProvider>
                }
            />
            <Route
                path="*"
                element={
                    <ChakraProvider theme={theme}>
                        <ErrorPageNotFound />
                    </ChakraProvider>
                }
            />
        </Routes>
    );
}

export default AppRoutes;
