import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import EditFormContainer from '@/components/EditForm/EditFormContainer';
import { editFormPagePaddingSx } from '@/components/EditForm/editFormPage.styles';
import useEditFormSection from '@/components/EditForm/useEditFormSection';
import ProjectSettingsAccess from '@/features/Project/components/ProjectSettingsAccess';
import ProjectSettingsAgreements from '@/features/Project/components/ProjectSettingsAgreements';
import ProjectSettingsDetails from '@/features/Project/components/ProjectSettingsDetails';
import ProjectSettingsNav, { ProjectSettingsSection } from '@/features/Project/components/ProjectSettingsNav';
import ProjectSettingsParticipantsInfo from '@/features/Project/components/ProjectSettingsParticipantsInfo';
import ProjectSettingsResources from '@/features/Project/components/ProjectSettingsResources';
import useProjectEdit from '@/features/Project/hooks/useProjectEdit';
import { projectQueries } from '@/hooks/projectQueries';
import useProjectPrivileges from '@/hooks/useProjectPrivileges';
import { Box, Button, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';

const VALID_SECTIONS: ProjectSettingsSection[] = ['details', 'access', 'agreements', 'participants', 'resources'];

function ProjectSettings() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project, isLoading, isError } = useQuery(projectQueries.detail(projectId));
    const { isAdmin, isLoading: privilegesLoading } = useProjectPrivileges(projectId);
    const editForm = useProjectEdit(project ?? undefined);
    const { activeSection, handleSectionChange } = useEditFormSection(VALID_SECTIONS, 'details');

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this project.
                </Typography>
                <Button component={RouterLink} to="/projects" size="small" sx={{ mt: 1 }}>
                    Back to Projects
                </Button>
            </Box>
        );
    }

    if (isLoading || privilegesLoading || !project || !editForm) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 1 }} />
            </Box>
        );
    }

    if (!isAdmin) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Projects', path: '/projects' },
                        { name: project.name, path: `/projects/${project._id}/overview` },
                        { name: 'Settings' },
                    ]}
                    accent="projects"
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this project.
                </Typography>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={editFormPagePaddingSx}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Projects', path: '/projects?scope=mine' },
                    { name: project.name, path: `/projects/${project._id}/overview` },
                    { name: 'Edit' },
                ]}
                accent="projects"
                sx={{ mb: 2 }}
            />
            <Typography variant="h6" sx={{ mb: 3, color: 'section.projects' }}>
                {editForm.draft.name || 'Untitled project'}
            </Typography>

            <EditFormContainer
                nav={
                    <ProjectSettingsNav
                        activeSection={activeSection}
                        onSectionChange={handleSectionChange}
                        numAgreements={editForm.draft.agreements?.length ?? 0}
                    />
                }
                onCancel={editForm.handleCancel}
                onSubmit={editForm.handleSubmit}
                isSubmitting={editForm.isSubmitting}
                submitDisabled={!editForm.isDirty}
                submitLabel="Save Changes"
            >
                {activeSection === 'details' && <ProjectSettingsDetails editForm={editForm} />}
                {activeSection === 'access' && <ProjectSettingsAccess editForm={editForm} />}
                {activeSection === 'agreements' && <ProjectSettingsAgreements editForm={editForm} />}
                {activeSection === 'participants' && <ProjectSettingsParticipantsInfo editForm={editForm} />}
                {activeSection === 'resources' && <ProjectSettingsResources editForm={editForm} />}
            </EditFormContainer>
        </Box>
    );
}

export default ProjectSettings;
