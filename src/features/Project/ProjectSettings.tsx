import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin } from '@/app/AuthContext.helpers';
import Page from '@/ui/Layout/Page';
import Breadcrumbs from '@/ui/Breadcrumbs';
import EditFormContainer from '@/ui/Layout/EditFormContainer';
import useEditFormSection from '@/ui/Layout/useEditFormSection';
import Tabs from '@/ui/Tabs';
import ProjectSettingsAccess from '@/features/Project/components/ProjectSettingsAccess';
import ProjectSettingsAgreements from '@/features/Project/components/ProjectSettingsAgreements';
import ProjectSettingsDetails from '@/features/Project/components/ProjectSettingsDetails';
import ProjectSettingsParticipantsInfo from '@/features/Project/components/ProjectSettingsParticipantsInfo';
import ProjectSettingsProtocols from '@/features/Project/components/ProjectSettingsProtocols';
import ProjectSettingsResources from '@/features/Project/components/ProjectSettingsResources';
import useProjectEdit from '@/features/Project/hooks/useProjectEdit';
import { projectQueries } from '@/domains/project/projectQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

type ProjectSettingsSection = 'details' | 'access' | 'agreements' | 'participants' | 'resources' | 'protocols';

const VALID_SECTIONS: ProjectSettingsSection[] = [
    'details',
    'access',
    'agreements',
    'participants',
    'resources',
    'protocols',
];

function ProjectSettings() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading, isError } = useQuery(projectQueries.detail(projectId));
    const { auth } = useAuth();
    const { isAdmin, isLoading: privilegesLoading } = useProjectPrivileges(projectId, auth.payload.sub?.toString());
    const platformAdmin = isPlatformAdmin(auth.payload);
    const editForm = useProjectEdit(project ?? undefined);
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');

    if (isError) {
        return (
            <Page>
                <Typography color="error" variant="body2">
                    There was an error loading this project.
                </Typography>
                <Button component={RouterLink} to="/projects" size="small" sx={{ mt: 1 }}>
                    Back to Projects
                </Button>
            </Page>
        );
    }

    if (isLoading || privilegesLoading || !project || !editForm) {
        return (
            <Page>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
            </Page>
        );
    }

    // other tabs save admins and members through auth, which needs the auth admin scope: platform admins get Protocols only
    if (!isAdmin && !platformAdmin) {
        return (
            <Page>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Projects', path: '/projects' },
                        { name: project.name, path: `/projects/${project._id}` },
                        { name: 'Settings' },
                    ]}
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this project.
                </Typography>
            </Page>
        );
    }

    const section = isAdmin ? activeSection : 'protocols';
    const allTabs = [
        { label: 'Details', value: 'details' as const },
        { label: 'Access', value: 'access' as const },
        {
            label: `Data Use Agreements (${editForm.draft.agreements?.length ?? 0})`,
            value: 'agreements' as const,
        },
        { label: 'Participants Info', value: 'participants' as const },
        { label: 'Resources', value: 'resources' as const },
        { label: 'Protocols', value: 'protocols' as const },
    ];
    // a platform administrator who is not a project admin gets Protocols only (the others save through auth)
    const tabs = isAdmin ? allTabs : allTabs.filter((tab) => tab.value === 'protocols');
    return (
        <Page fillViewport sx={{ paddingBottom: '0 !important' }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Projects', path: '/projects?scope=mine' },
                    { name: project.name, path: `/projects/${project._id}` },
                    { name: 'Edit' },
                ]}
                sx={{ mb: 2 }}
            />

            <EditFormContainer
                tabs={<Tabs tabs={tabs} value={section} onChange={handleSectionChange} />}
                hideFooter={section === 'protocols'}
                onCancel={editForm.handleCancel}
                onSubmit={editForm.handleSubmit}
                isSubmitting={editForm.isSubmitting}
                submitDisabled={!editForm.isDirty}
                submitLabel="Save Changes"
            >
                {section === 'details' && <ProjectSettingsDetails editForm={editForm} />}
                {section === 'access' && <ProjectSettingsAccess editForm={editForm} />}
                {section === 'agreements' && <ProjectSettingsAgreements editForm={editForm} />}
                {section === 'participants' && <ProjectSettingsParticipantsInfo editForm={editForm} />}
                {section === 'resources' && <ProjectSettingsResources editForm={editForm} />}
                {/* kept mounted so unsaved visit types survive a tab switch */}
                <Box sx={{ display: section === 'protocols' ? 'block' : 'none' }}>
                    <ProjectSettingsProtocols project={project} />
                </Box>
            </EditFormContainer>
        </Page>
    );
}

export default ProjectSettings;
