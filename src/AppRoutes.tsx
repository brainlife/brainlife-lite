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
import PublicationsPage from '@features/Publications/PublicationsPage';
import MyProjects from '@features/Projects/components/MyProjects';
import PublicProjects from '@features/Projects/components/PublicProjects';
import ProjectsPage from '@features/Projects/ProjectsPage';
import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import ProjectRouteGuard from './guards/ProjectRouteGuard';
import AppsPage from './features/Apps/AppsPage';
import BossDBPage from './features/BossDB/BossDBPage';
import BossDBDetailPage from './features/BossDB/BossDBDetailPage';
import BossDBS3Browser from './features/BossDB/BossDBS3Browser';
import DANDIPage from './features/DANDI/DANDIPage';
import DANDIDetailPage from './features/DANDI/DANDIDetailPage';
import EMBERPage from './features/EMBER/EMBERPage';
import EMBERDetailPage from './features/EMBER/EMBERDetailPage';
import CollectionPage from './features/Collection/CollectionPage';
import CollectionPageData from './features/Collection/components/CollectionPageData';
import CollectionPageInfo from './features/Collection/components/CollectionPageInfo';
import CollectionsPage from './features/Collections/CollectionsPage';
import ProjectData from './features/ProjectData/ProjectData';
import ProjectDataS3 from './features/ProjectDataS3/ProjectDataS3';
import ProjectPlayground from './features/ProjectPlayground/ProjectPlayground';
import ProjectPlaygrounds from './features/ProjectPlaygrounds/ProjectPlaygrounds';
import ProjectProcesses from './features/ProjectProcesses/ProjectProcesses';
import InitialPrompt from './features/ProjectProcessing/components/InitialPrompt';
import ProjectProcessing from './features/ProjectProcessing/ProjectProcessing';
import theme from './theme';
import Hub from './features/Hub/Hub';
import AuthRouteGuard from './guards/AuthRouteGuard';
import Assistant from './features/Assistant/Assistant';
import { AssistantProvider } from './features/Assistant/contexts/AssistantContext';
import ProjectAgreementsGuard from './guards/ProjectAgreementsGuard';

function PubsAliasRedirect() {
    const { publicationId } = useParams<{ publicationId: string }>();
    return <Navigate replace to={`/publications/${encodeURIComponent(publicationId || '')}`} />;
}

function AppRoutes() {
    const [searchParams] = useSearchParams();
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to={`/dashboard?${searchParams.toString()}`} />} />
            <Route path="/apps" element={<AppsPage />} />
            <Route
                path="/publications"
                element={
                    <ChakraProvider theme={theme}>
                        <PublicationsPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/publications/:publicationId"
                element={
                    <ChakraProvider theme={theme}>
                        <ProjectPublication />
                    </ChakraProvider>
                }
            />
            <Route path="/pubs" element={<Navigate replace to="/publications" />} />
            <Route path="/pubs/:publicationId" element={<PubsAliasRedirect />} />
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
                path="/ember"
                element={
                    <ChakraProvider theme={theme}>
                        <EMBERPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/ember/:identifier"
                element={
                    <ChakraProvider theme={theme}>
                        <EMBERDetailPage />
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
                path="/bossdb-s3-browser"
                element={
                    <ChakraProvider theme={theme}>
                        <BossDBS3Browser />
                    </ChakraProvider>
                }
            />
            <Route path="/collections" element={<CollectionsPage />} />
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
                path="/dashboard"
                element={
                    <AuthRouteGuard>
                        <Hub />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/assistant"
                element={
                    <AuthRouteGuard>
                        <AssistantProvider>
                            <Assistant />
                        </AssistantProvider>
                    </AuthRouteGuard>
                }
            />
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
                element={
                    <ProjectRouteGuard
                        publicProjectAccess="all"
                        listedProjectAccess="all"
                        privateProjectAccess={['admin', 'member', 'guest']}
                    >
                        <ProjectPage />
                    </ProjectRouteGuard>
                }
                children={[
                    <Route
                        key="overview"
                        index
                        path="overview"
                        element={
                            <ProjectRouteGuard
                                publicProjectAccess="all"
                                listedProjectAccess="all"
                                privateProjectAccess={['admin', 'member', 'guest']}
                            >
                                <ProjectOverview />
                            </ProjectRouteGuard>
                        }
                    />,
                    <Route
                        key="data"
                        path="data"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess="all"
                                    listedProjectAccess={['admin', 'member', 'guest']}
                                    privateProjectAccess={['admin', 'member', 'guest']}
                                >
                                    <ProjectAgreementsGuard>
                                        <ProjectData />
                                    </ProjectAgreementsGuard>
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="data-s3"
                        path="data-s3"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess="all"
                                    listedProjectAccess={['admin', 'member', 'guest']}
                                    privateProjectAccess={['admin', 'member', 'guest']}
                                >
                                    <ProjectDataS3 />
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="playground"
                        path="processing/playgrounds/:playgroundId"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member']}
                                    listedProjectAccess={['admin', 'member']}
                                    privateProjectAccess={['admin', 'member']}
                                >
                                    <ProjectPlayground />
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="processing"
                        path="processing"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member']}
                                    listedProjectAccess={['admin', 'member']}
                                    privateProjectAccess={['admin', 'member']}
                                >
                                    <ProjectProcessing />
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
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
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member']}
                                    listedProjectAccess={['admin', 'member']}
                                    privateProjectAccess={['admin', 'member']}
                                >
                                    <ChakraProvider theme={theme}>
                                        <ProjectAnalyses />
                                    </ChakraProvider>
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="publications"
                        path="publications"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member']}
                                    listedProjectAccess={['admin', 'member']}
                                    privateProjectAccess={['admin', 'member']}
                                >
                                    <ChakraProvider theme={theme}>
                                        <ProjectPublications />
                                    </ChakraProvider>
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="publication-edit"
                        path="publications/:publicationId/edit"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member']}
                                    listedProjectAccess={['admin', 'member']}
                                    privateProjectAccess={['admin', 'member']}
                                >
                                    <ChakraProvider theme={theme}>
                                        <ProjectPublicationEdit />
                                    </ChakraProvider>
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="publication-new"
                        path="publications/new"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member']}
                                    listedProjectAccess={['admin', 'member']}
                                    privateProjectAccess={['admin', 'member']}
                                >
                                    <ChakraProvider theme={theme}>
                                        <ProjectPublicationNew />
                                    </ChakraProvider>
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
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
