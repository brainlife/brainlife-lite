import { useAuth } from './AuthContext';
import CompetitionReview from '@/features/CompetitionReview/CompetitionReview';
import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import ProjectProcessingPipeline from '@/features/ProjectProcessingPipeline/ProjectProcessingPipeline';
import ProjectsPage from '@/features/Projects/ProjectsPage';
import ProjectPageRoute from '@/app/ProjectPageRoute';
import ProjectSettings from '@features/Project/ProjectSettings';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectPublications from '@features/Publications/ProjectPublications';
import PublicationPage from '@features/PublicationPage/PublicationPage';
import PublicationSettings from '@/features/PublicationSettings/PublicationSettings';
import { PublicationVisualizationRoute } from '@features/PublicationPage/components/PublicationVisualizationViewer';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import ScrollLock from './ScrollLock';
import AdminPage from '@/features/Admin/AdminPage';
import AppPage from '@/features/Apps/AppPage';
import AppSettings from '@/features/AppSettings/AppSettings';
import AppsPage from '@/features/Apps/AppsPage';
import AppOverview from '@/features/Apps/components/AppOverview';
import AppProcesses from '@/features/Apps/components/AppProcesses';
import Assistant from '@/features/Assistant/Assistant';
import SharedConversation from '@/features/Assistant/SharedConversation';
import { AssistantProvider } from '@/domains/assistant/AssistantContext';
import BossDBData from '@/features/BossDB/BossDBData';
import BossDBOverview from '@/features/BossDB/BossDBOverview';
import BossDBPage from '@/features/BossDB/BossDBPage';
import BossDBSearchPage from '@/features/BossDB/BossDBSearchPage';
import CollectionData from '@/features/Collection/CollectionData';
import CollectionOverview from '@/features/Collection/CollectionOverview';
import CollectionPage from '@/features/Collection/CollectionPage';
import CollectionsSearchPage from '@/features/Collections/CollectionsSearchPage';
import DANDIData from '@/features/DANDI/DANDIData';
import DANDIOverview from '@/features/DANDI/DANDIOverview';
import DANDIPage from '@/features/DANDI/DANDIPage';
import DANDISearchPage from '@/features/DANDI/DANDISearchPage';
import DatatypePage from '@/features/Datatypes/DatatypePage';
import DatatypeSettings from '@/features/Datatypes/DatatypeSettings';
import DatatypesPage from '@/features/Datatypes/DatatypesPage';
import EmberOverview from '@/features/EMBER/EMBEROverview';
import EmberPage from '@/features/EMBER/EMBERPage';
import EmberData from '@/features/EMBER/EmberData';
import EmberSearchPage from '@/features/EMBER/EmberSearchPage';
import Hub from '@/features/Hub/Hub';
import ProjectData from '@/features/ProjectData/ProjectData';
import ProjectDataS3 from '@/features/ProjectDataS3/ProjectDataS3';
import ProjectProcessEditor from '@/features/ProjectProcessEditor/ProjectProcessEditor';
import ProjectProcessing from '@/features/ProjectProcessing/ProjectProcessing';
import ProjectProcessingProcesses from '@/features/ProjectProcessingProcesses/ProjectProcessingProcesses';
import ProjectProcessingSummary from '@/features/ProjectProcessingSummary/ProjectProcessingSummary';
import PublicationsPage from '@/features/Publications/PublicationsPage';
import ResourcePage from '@/features/Resources/ResourcePage';
import ResourceSettings from '@/features/Resources/ResourceSettings';
import ResourcesPage from '@/features/Resources/ResourcesPage';
import ResourceOverview from '@/features/Resources/components/ResourceOverview';
import ResourceProcesses from '@/features/Resources/components/ResourceProcesses';
import AdminRouteGuard from './AdminRouteGuard';
import ValidationEngineRouteGuard from './ValidationEngineRouteGuard';
import ValidationEnginePage from '@/features/ValidationEngine/ValidationEnginePage';
import AuthRouteGuard from './AuthRouteGuard';
import OrganizationPage from '@/features/Organization/OrganizationPage';
import OrganizationsPage from '@/features/Organization/OrganizationsPage';
import ProtocolEditPage from '@/features/Organization/ProtocolEditPage';
import ProtocolProjectsPage from '@/features/Organization/ProtocolProjectsPage';
import ProtocolCheckPage from '@/features/Project/ProtocolCheckPage';
import ProjectAgreementsGuard from './ProjectAgreementsGuard';
import ProjectRouteGuard from './ProjectRouteGuard';
import PublicDatasetsAggregatePage from '@/features/PublicDatasetsAggregate/PublicDatasetsAggregatePage';

function AppRoutes() {
    const { auth } = useAuth();
    const [searchParams] = useSearchParams();
    const homeSearch = new URLSearchParams(searchParams);
    if (!auth.jwt && !homeSearch.get('scope')) homeSearch.set('scope', 'public');
    const dashboardQuery = searchParams.toString();
    const homeTarget = auth.jwt
        ? `/dashboard${dashboardQuery ? `?${dashboardQuery}` : ''}`
        : `/publications?${homeSearch.toString()}`;
    return (
        <Routes>
            <Route path="/" element={<Navigate replace to={homeTarget} />} />
            <Route path="/apps" element={<AppsPage />} />
            <Route path="/apps/:appId" element={<AppPage />}>
                <Route index element={<AppOverview />} />
                <Route path="processes" element={<AppProcesses />} />
            </Route>
            <Route path="/apps/:appId/settings" element={<AppSettings />} />
            <Route path="/research" element={<Navigate replace to="/publications?scope=public" />} />
            {/* old address, kept so existing links still open the page */}
            <Route path="/connects-validation-engine" element={<Navigate replace to="/validation-engine" />} />
            <Route path="/publications" element={<PublicationsPage />} />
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
            >
                <Route index element={<ResourceOverview />} />
                <Route path="processes" element={<ResourceProcesses />} />
            </Route>

            <Route
                path="/organizations"
                element={
                    <AuthRouteGuard>
                        <OrganizationsPage />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/organizations/:organizationId/protocols/:protocolId/projects"
                element={
                    <AuthRouteGuard>
                        <ProtocolProjectsPage />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/organizations/:organizationId/protocols/:protocolId"
                element={
                    <AuthRouteGuard>
                        <ProtocolEditPage />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/projects/:projectId/protocols/edit/:protocolId"
                element={
                    <AuthRouteGuard>
                        <ProtocolEditPage />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/projects/:projectId/protocols/:label/check"
                element={
                    <AuthRouteGuard>
                        <ProtocolCheckPage />
                    </AuthRouteGuard>
                }
            />
            <Route
                path="/organizations/:organizationId"
                element={
                    <AuthRouteGuard>
                        <OrganizationPage />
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
                path="/validation-engine"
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
                        <AssistantProvider auth={auth}>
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
                        <ProjectPageRoute />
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
                ]}
            />
            <Route path="/notallowed" element={<ErrorPageNotAllowed />} />
            <Route
                path="/publications/:publicationId/edit"
                element={
                    <AuthRouteGuard>
                        <PublicationSettings />
                    </AuthRouteGuard>
                }
            />
            <Route path="/publications/:publicationId" element={<PublicationPage />} />
            <Route
                path="/pub-view/:publicationId/:groupRef/:visualizationIndex"
                element={<PublicationVisualizationRoute />}
            />
            <Route path="/notfound" element={<ErrorPageNotFound />} />
            <Route path="*" element={<ErrorPageNotFound />} />
        </Routes>
    );
}

export default AppRoutes;
