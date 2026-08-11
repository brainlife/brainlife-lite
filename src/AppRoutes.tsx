import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectPipeline from '@/features/ProjectPipeline/ProjectPipeline';
import { ChakraProvider } from '@chakra-ui/react';
import ProjectPage from '@features/Project/ProjectPage';
import ProjectSettings from '@features/Project/ProjectSettings';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectPublication from '@features/ProjectPublication/ProjectPublication';
import { PublicationVisualizationRoute } from '@features/ProjectPublication/components/PublicationVisualizationViewer';
import ProjectPublicationEdit from '@features/ProjectPublicationEdit/ProjectPublicationEdit';
import ProjectPublicationNew from '@features/ProjectPublicationNew/ProjectPublicationNew';
import ProjectPublications from '@features/ProjectPublications/ProjectPublications';
import ProjectsPage from '@/features/Projects/ProjectsPage';
import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import AppPage from './features/Apps/AppPage';
import AppSettings from './features/Apps/AppSettings';
import AppsPage from './features/Apps/AppsPage';
import Assistant from './features/Assistant/Assistant';
import ReplayConversation from './features/Assistant/ReplayConversation';
import SharedConversation from './features/Assistant/SharedConversation';
import { AssistantProvider } from './features/Assistant/contexts/AssistantContext';
import BossDBDetailPage from './features/BossDB/BossDBDetailPage';
import BossDBPage from './features/BossDB/BossDBPage';
import BossDBS3Browser from './features/BossDB/BossDBS3Browser';
import CollectionPage from './features/Collection/CollectionPage';
import CollectionPageData from './features/Collection/components/CollectionPageData';
import CollectionPageInfo from './features/Collection/components/CollectionPageInfo';
import CollectionsPage from './features/Collections/CollectionsPage';
import DANDIDetailPage from './features/DANDI/DANDIDetailPage';
import DANDIPage from './features/DANDI/DANDIPage';
import EMBERDetailPage from './features/EMBER/EMBERDetailPage';
import EMBERPage from './features/EMBER/EMBERPage';
import Hub from './features/Hub/Hub';
import ProjectData from './features/ProjectData/ProjectData';
import ProjectDataS3 from './features/ProjectDataS3/ProjectDataS3';
import ProjectPlayground from './features/ProjectPlayground/ProjectPlayground';
import ProjectPlaygrounds from './features/ProjectPlaygrounds/ProjectPlaygrounds';
import ProjectProcesses from './features/ProjectProcesses/ProjectProcesses';
import InitialPrompt from './features/ProjectProcessing/components/InitialPrompt';
import ProjectProcessing from './features/ProjectProcessing/ProjectProcessing';
import AuthRouteGuard from './guards/AuthRouteGuard';
import ProjectAgreementsGuard from './guards/ProjectAgreementsGuard';
import ProjectRouteGuard from './guards/ProjectRouteGuard';
import theme from './theme';
import PublicDatasets from './features/PublicDatasets/PublicDatasets';
import ResearchPage from './features/Research/ResearchPage';
import DatatypesPage from './features/Datatypes/DatatypesPage';
import ResourcesPage from './features/Resources/ResourcesPage';
import ResourcePage from './features/Resources/ResourcePage';
import ResourceSettings from './features/Resources/ResourceSettings';
import ScrollLock from './components/ScrollLock';

function LegacyPublicationEditRedirect() {
    const { publicationId } = useParams<{ publicationId: string }>();
    return <Navigate replace to={`/publications/${encodeURIComponent(publicationId || '')}/edit`} />;
}

function AppRoutes() {
    const [searchParams] = useSearchParams();
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to={`/dashboard?${searchParams.toString()}`} />} />
            <Route path="/apps" element={<AppsPage />} />
            <Route path="/apps/:appId" element={<AppPage />} />
            <Route path="/apps/:appId/settings" element={<AppSettings />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/datatypes" element={<DatatypesPage />} />
            <Route
                path="/resources"
                element={
                    <AuthRouteGuard>
                        <ResourcesPage />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/resources/:resourceId/settings"
                element={
                    <AuthRouteGuard>
                        <ResourceSettings />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/resources/:resourceId"
                element={
                    <AuthRouteGuard>
                        <ResourcePage />
                    </AuthRouteGuard>
                }
            />
            <Route path="/public-datasets" element={<PublicDatasets />} />
            <Route path="/public-datasets/library" element={<CollectionsPage />} />
            <Route
                path="/public-datasets/library/:collectionId"
                element={
                    <ChakraProvider theme={theme}>
                        <CollectionPage />
                    </ChakraProvider>
                }
            >
                <Route path="info" element={<CollectionPageInfo />} />
                <Route path="data" element={<CollectionPageData />} />
                <Route index element={<Navigate replace to="info" />} />
            </Route>
            <Route
                path="/public-datasets/dandi"
                element={
                    <ChakraProvider theme={theme}>
                        <DANDIPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/public-datasets/dandi/:identifier"
                element={
                    <ChakraProvider theme={theme}>
                        <DANDIDetailPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/public-datasets/ember"
                element={
                    <ChakraProvider theme={theme}>
                        <EMBERPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/public-datasets/ember/:id"
                element={
                    <ChakraProvider theme={theme}>
                        <EMBERDetailPage />
                    </ChakraProvider>
                }
            />
            <Route path="/public-datasets/bossdb/s3-browser" element={<BossDBS3Browser />} />
            <Route
                path="/public-datasets/bossdb"
                element={
                    <ChakraProvider theme={theme}>
                        <BossDBPage />
                    </ChakraProvider>
                }
            />
            <Route
                path="/public-datasets/bossdb/:id"
                element={
                    <ChakraProvider theme={theme}>
                        <BossDBDetailPage />
                    </ChakraProvider>
                }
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
                path="/skai/:sessionId?"
                element={
                    <AuthRouteGuard>
                        <ScrollLock />
                        <AssistantProvider>
                            <Assistant />
                        </AssistantProvider>
                    </AuthRouteGuard>
                }
            />
            <Route path="/skai/shared/:shareToken" element={<SharedConversation />} />
            <Route
                path="/skai/replay/:replayId?"
                element={
                    <>
                        <ScrollLock />
                        <ReplayConversation />
                    </>
                }
            />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route
                path="/projects/:projectId/settings"
                element={
                    <AuthRouteGuard>
                        <ProjectRouteGuard
                            publicProjectAccess={['admin']}
                            listedProjectAccess={['admin']}
                            privateProjectAccess={['admin']}
                        >
                            <ProjectSettings />
                        </ProjectRouteGuard>
                    </AuthRouteGuard>
                }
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
                        path="data/:datasetId?"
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
                        element={<LegacyPublicationEditRedirect />}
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
                path="/publications/:publicationId/edit"
                element={
                    <AuthRouteGuard>
                        <ChakraProvider theme={theme}>
                            <ProjectPublicationEdit />
                        </ChakraProvider>
                    </AuthRouteGuard>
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
            <Route
                path="/pub-view/:publicationId/:groupRef/:visualizationIndex"
                element={<PublicationVisualizationRoute />}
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
