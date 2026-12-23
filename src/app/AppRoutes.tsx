import { useAuth } from './AuthContext';
import ErrorPageNotAllowed from '@/features/Error/ErrorPageNotAllowed';
import ErrorPageNotFound from '@/features/Error/ErrorPageNotFound';
import PublicationPage from '@features/PublicationPage/PublicationPage';
import PublicationSettings from '@/features/PublicationSettings/PublicationSettings';
import { PublicationVisualizationRoute } from '@features/PublicationPage/components/PublicationVisualizationViewer';
import { Navigate, Route, Routes, useSearchParams } from 'react-router-dom';
import { projectRoutes } from './ProjectRoutes';
import { publicDatasetRoutes } from './PublicDatasetRoutes';
import ScrollLock from './ScrollLock';
import AdminPage from '@/features/Admin/AdminPage';
import AppPage from '@/features/Apps/AppPage';
import AppSettings from '@/features/AppSettings/AppSettings';
import AppsPage from '@/features/Apps/AppsPage';
import AppOverview from '@/features/Apps/components/AppOverview';
import AppProcesses from '@/features/Apps/components/AppProcesses';
import Assistant from '@/features/Assistant/Assistant';
import SharedConversation from '@/features/Assistant/SharedConversation';
import { AssistantProvider } from '@/domains/assistantChat/AssistantContext';
import DatatypePage from '@/features/Datatypes/DatatypePage';
import DatatypeSettings from '@/features/Datatypes/Settings/DatatypeSettings';
import DatatypesPage from '@/features/Datatypes/DatatypesPage';
import Hub from '@/features/Hub/Hub';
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
                path="/organizations/:organizationId/resources/:resourceId/settings"
                element={
                    <AuthRouteGuard>
                        <ResourceSettings />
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

            {publicDatasetRoutes()}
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
            {projectRoutes()}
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
