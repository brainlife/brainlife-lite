import { useAuth } from '@/contexts/AuthContext';
import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import CompetitionReview from '@/features/CompetitionReview/CompetitionReview';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectProcessingPipeline from '@/features/ProjectProcessingPipeline/ProjectProcessingPipeline';
import ProjectsPage from '@/features/Projects/ProjectsPage';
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
import { Navigate, Route, Routes, useParams, useSearchParams } from 'react-router-dom';
import ScrollLock from './components/ScrollLock';
import AdminPage from './features/Admin/AdminPage';
import AppPage from './features/Apps/AppPage';
import AppSettings from './features/Apps/AppSettings';
import AppsPage from './features/Apps/AppsPage';
import Assistant from './features/Assistant/Assistant';
import SharedConversation from './features/Assistant/SharedConversation';
import { AssistantProvider } from './features/Assistant/contexts/AssistantContext';
import BossDBSearchPage from './features/BossDB/BossDBSearchPage';
import BossDBPage from './features/BossDB/BossDBPage';
import BossDBOverview from './features/BossDB/BossDBOverview';
import BossDBData from './features/BossDB/BossDBData';
import CollectionData from './features/Collection/CollectionData';
import CollectionOverview from './features/Collection/CollectionOverview';
import CollectionPage from './features/Collection/CollectionPage';
import CollectionsSearchPage from './features/Collections/CollectionsSearchPage';
import DANDIPage from './features/DANDI/DANDIPage';
import DANDIOverview from './features/DANDI/DANDIOverview';
import DANDIData from './features/DANDI/DANDIData';
import DANDISearchPage from './features/DANDI/DANDISearchPage';
import DatatypePage from './features/Datatypes/DatatypePage';
import DatatypeSettings from './features/Datatypes/DatatypeSettings';
import DatatypesPage from './features/Datatypes/DatatypesPage';
import EmberData from './features/EMBER/EmberData';
import EmberSearchPage from './features/EMBER/EmberSearchPage';
import Hub from './features/Hub/Hub';
import ProjectData from './features/ProjectData/ProjectData';
import ProjectDataS3 from './features/ProjectDataS3/ProjectDataS3';
import ProjectProcessEditor from './features/ProjectProcessEditor/ProjectProcessEditor';
import ProjectProcessing from './features/ProjectProcessing/ProjectProcessing';
import ProjectProcessingProcesses from './features/ProjectProcessingProcesses/ProjectProcessingProcesses';
import ProjectProcessingSummary from './features/ProjectProcessingSummary/ProjectProcessingSummary';
import ResearchPage from './features/Research/ResearchPage';
import ResourcePage from './features/Resources/ResourcePage';
import ResourceSettings from './features/Resources/ResourceSettings';
import ResourcesPage from './features/Resources/ResourcesPage';
import AdminRouteGuard from './guards/AdminRouteGuard';
import ValidationEngineRouteGuard from './guards/ValidationEngineRouteGuard';
import ValidationEnginePage from './features/ValidationEngine/ValidationEnginePage';
import AuthRouteGuard from './guards/AuthRouteGuard';
import ProjectAgreementsGuard from './guards/ProjectAgreementsGuard';
import ProjectRouteGuard from './guards/ProjectRouteGuard';
import theme from './theme';
import PublicDatasetsAggregatePage from './features/PublicDatasetsAggregate/PublicDatasetsAggregatePage';
import EmberPage from './features/EMBER/EMBERPage';
import EmberOverview from './features/EMBER/EMBEROverview';

function LegacyPublicationEditRedirect() {
    const { publicationId } = useParams<{ publicationId: string }>();
    return <Navigate replace to={`/publications/${encodeURIComponent(publicationId || '')}/edit`} />;
}

function AppRoutes() {
    const { auth } = useAuth();
    const [searchParams] = useSearchParams();
    const homePath = auth.jwt ? 'dashboard' : 'research';
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to={`/${homePath}?${searchParams.toString()}`} />} />
            <Route path="/apps" element={<AppsPage />} />
            <Route path="/apps/:appId" element={<AppPage />} />
            <Route path="/apps/:appId/settings" element={<AppSettings />} />
            <Route path="/research" element={<ResearchPage />} />
            <Route path="/datatypes" element={<DatatypesPage />} />
            <Route path="/datatypes/:datatypeId" element={<DatatypePage />} />
            <Route
                path="/datatypes/:datatypeId/settings"
                element={
                    <AuthRouteGuard>
                        <DatatypeSettings />
                    </AuthRouteGuard>
                }
            />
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
            <Route path="/public-datasets" element={<PublicDatasetsAggregatePage />} />
            <Route path="/public-datasets/library" element={<CollectionsSearchPage />} />
            <Route path="/public-datasets/library/:collectionId" element={<CollectionPage />}>
                <Route index element={<CollectionOverview />} />
                <Route path="data" element={<CollectionData />} />
                <Route path="info" element={<Navigate replace to=".." />} />
            </Route>
            <Route path="/public-datasets/dandi" element={<DANDISearchPage />} />
            <Route path="/public-datasets/dandi/:identifier" element={<DANDIPage />}>
                <Route index element={<DANDIOverview />} />
                <Route path="data" element={<DANDIData />} />
            </Route>
            <Route path="/public-datasets/ember" element={<EmberSearchPage />} />
            <Route path="/public-datasets/ember/:identifier" element={<EmberPage />}>
                <Route index element={<EmberOverview />} />
                <Route path="data" element={<EmberData />} />
            </Route>
            <Route path="/public-datasets/bossdb" element={<BossDBSearchPage />} />
            <Route path="/public-datasets/bossdb/:identifier" element={<BossDBPage />}>
                <Route index element={<BossDBOverview />} />
                <Route path="data" element={<BossDBData />} />
            </Route>
            <Route
                path="/dashboard"
                element={
                    <AuthRouteGuard>
                        <Hub />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/connects-validation-engine"
                element={
                    <AuthRouteGuard>
                        <ValidationEngineRouteGuard>
                            <ValidationEnginePage />
                        </ValidationEngineRouteGuard>
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/admin"
                element={
                    <AuthRouteGuard>
                        <AdminRouteGuard>
                            <AdminPage />
                        </AdminRouteGuard>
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
                        key="competition-review"
                        path="competition-review"
                        element={
                            <AuthRouteGuard>
                                <ProjectRouteGuard
                                    publicProjectAccess={['admin', 'member', 'guest']}
                                    listedProjectAccess={['admin', 'member', 'guest']}
                                    privateProjectAccess={['admin', 'member', 'guest']}
                                >
                                    <ProjectAgreementsGuard>
                                        <CompetitionReview />
                                    </ProjectAgreementsGuard>
                                </ProjectRouteGuard>
                            </AuthRouteGuard>
                        }
                    />,
                    <Route
                        key="overview"
                        index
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
                            <Route key="summary" index element={<ProjectProcessingSummary />} />,
                            <Route key="pipeline" path="pipeline" element={<ProjectProcessingPipeline />} />,
                            <Route key="processes" path="processes" element={<ProjectProcessingProcesses />} />,
                            <Route
                                key="process-editor"
                                path="processes/:instanceId/editor"
                                element={<ProjectProcessEditor />}
                            />,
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
                                    <ProjectAnalyses />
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
                                    <ProjectPublications />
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
            <Route path="/publications/:publicationId" element={<ProjectPublication />} />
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
