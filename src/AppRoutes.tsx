import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectPipeline from '@/features/ProjectPipeline/ProjectPipeline';
import { ChakraProvider } from '@chakra-ui/react';
import ProjectPage from '@features/Project/ProjectPage';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectPublication from '@features/ProjectPublication/ProjectPublication';
import ProjectPublicationEdit from '@features/ProjectPublicationEdit/ProjectPublicationEdit';
import ProjectPublicationNew from '@features/ProjectPublicationNew/ProjectPublicationNew';
import ProjectPublications from '@features/ProjectPublications/ProjectPublications';
import MyProjects from '@features/Projects/components/MyProjects';
import PublicProjects from '@features/Projects/components/PublicProjects';
import ProjectsPage from '@features/Projects/ProjectsPage';
import { ThemeProvider } from '@mui/material';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppRouteGuard from './AppRouteGuard';
import AppsPage from './features/Apps/AppsPage';
import BossDBPage from './features/BossDB/BossDBPage';
import BossDBDetailPage from './features/BossDB/BossDBDetailPage';
import DANDIPage from './features/DANDI/DANDIPage';
import DANDIDetailPage from './features/DANDI/DANDIDetailPage';
import CollectionPage from './features/Collection/CollectionPage';
import CollectionPageData from './features/Collection/components/CollectionPageData';
import CollectionPageInfo from './features/Collection/components/CollectionPageInfo';
import CollectionsPage from './features/Collections/CollectionsPage';
import ProjectData from './features/ProjectData/ProjectData';
import ProjectPlayground from './features/ProjectPlayground/ProjectPlayground';
import ProjectPlaygrounds from './features/ProjectPlaygrounds/ProjectPlaygrounds';
import ProjectProcesses from './features/ProjectProcesses/ProjectProcesses';
import InitialPrompt from './features/ProjectProcessing/components/InitialPrompt';
import ProjectProcessing from './features/ProjectProcessing/ProjectProcessing';
import theme from './theme';
import themeMui from './themeMui';

function AppRoutes() {
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to="/projects/myprojects" />} />
            <Route
                path="/apps"
                element={
                    <ThemeProvider theme={themeMui}>
                        <AppsPage />
                    </ThemeProvider>
                }
            />
            <Route
                path="/dandi"
                element={
                    <ChakraProvider theme={theme}>
                        <DANDIPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/dandi/:identifier"
                element={
                    <ChakraProvider theme={theme}>
                        <DANDIDetailPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/bossdb"
                element={
                    <ChakraProvider theme={theme}>
                        <BossDBPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/bossdb/:id"
                element={
                    <ChakraProvider theme={theme}>
                        <BossDBDetailPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/collections"
                element={
                    <ThemeProvider theme={themeMui}>
                        <CollectionsPage />
                    </ThemeProvider>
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
                    <Route
                        key="data"
                        path="/collections/:collectionId/data"
                        element={
                            <ThemeProvider theme={themeMui}>
                                <CollectionPageData />
                            </ThemeProvider>
                        }
                    />,
                    <Route key="collections-index" index element={<Navigate replace to="info" />} />,
                ]}
            />
            <Route
                path="/projects"
                element={
                    <ThemeProvider theme={themeMui}>
                        <ProjectsPage />
                    </ThemeProvider>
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
                    <Route
                        key="data"
                        path="data"
                        element={
                            <AppRouteGuard>
                                <ProjectData />
                            </AppRouteGuard>
                        }
                    />,
                    <Route
                        key="playground"
                        path="processing/playgrounds/:playgroundId"
                        element={
                            <AppRouteGuard strict>
                                <ThemeProvider theme={themeMui}>
                                    <ProjectPlayground />
                                </ThemeProvider>
                            </AppRouteGuard>
                        }
                    />,
                    <Route
                        key="processing"
                        path="processing"
                        element={
                            <AppRouteGuard strict>
                                <ProjectProcessing />
                            </AppRouteGuard>
                        }
                        children={[
                            <Route key="base" path="" element={<InitialPrompt />} />,
                            <Route key="playgrounds" path="playgrounds" element={<ProjectPlaygrounds />} />,
                            <Route key="pipeline" path="pipeline" element={<ProjectPipeline />} />,
                            <Route key="processes" path="processes" element={<ProjectProcesses />} />,
                            // <Route key="processing-index" index element={<Navigate replace to="pipeline" />} />,
                        ]}
                    />,
                    <Route
                        key="analysis"
                        path="analysis"
                        element={
                            <AppRouteGuard strict>
                                <ChakraProvider theme={theme}>
                                    <ProjectAnalyses />
                                </ChakraProvider>
                            </AppRouteGuard>
                        }
                    />,
                    <Route
                        key="publications"
                        path="publications"
                        element={
                            <AppRouteGuard strict>
                                <ChakraProvider theme={theme}>
                                    <ProjectPublications />
                                </ChakraProvider>
                            </AppRouteGuard>
                        }
                    />,
                    <Route
                        key="publication-edit"
                        path="publications/:publicationId/edit"
                        element={
                            <AppRouteGuard strict>
                                <ChakraProvider theme={theme}>
                                    <ProjectPublicationEdit />
                                </ChakraProvider>
                            </AppRouteGuard>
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
