import { Route } from 'react-router-dom';
import CompetitionReview from '@/features/CompetitionReview/CompetitionReview';
import ProjectProcessingPipeline from '@/features/ProjectProcessingPipeline/ProjectProcessingPipeline';
import ProjectsPage from '@/features/Projects/ProjectsPage';
import ProjectPageRoute from '@/app/ProjectPageRoute';
import ProjectSettings from '@features/Project/ProjectSettings';
import ProjectAnalyses from '@features/ProjectAnalyses/ProjectAnalyses';
import ProjectOverview from '@features/ProjectOverview/ProjectOverview';
import ProjectPublications from '@features/Publications/ProjectPublications';
import ProjectData from '@/features/ProjectData/ProjectData';
import ProjectDataS3 from '@/features/ProjectDataS3/ProjectDataS3';
import ProjectProcessEditor from '@/features/ProjectProcessEditor/ProjectProcessEditor';
import ProjectProcessing from '@/features/ProjectProcessing/ProjectProcessing';
import ProjectProcessingProcesses from '@/features/ProjectProcessingProcesses/ProjectProcessingProcesses';
import ProjectProcessingSummary from '@/features/ProjectProcessingSummary/ProjectProcessingSummary';
import AuthRouteGuard from './AuthRouteGuard';
import ProjectAgreementsGuard from './ProjectAgreementsGuard';
import ProjectRouteGuard from './ProjectRouteGuard';

export function projectRoutes() {
    return [
        <Route key="projects" path="/projects" element={<ProjectsPage />} />,
        <Route
            key="project-settings"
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
        />,
        <Route
            key="project"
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
        />,
    ];
}
