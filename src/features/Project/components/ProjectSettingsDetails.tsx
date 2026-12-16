import { useAuth } from '@/app/AuthContext';
import ConfirmationDialog from '@/ui/ConfirmationDialog';
import EditFormSection from '@/ui/Layout/EditFormSection';
import PageSection from '@/ui/Layout/PageSection';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import useDeleteProjectById from '@/domains/project/useDeleteProjectById';
import { Avatar, Box, Button, FormLabel, Stack, TextField } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ProjectSettingsDetails({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { auth } = useAuth();
    const { mutate: deleteProject, isPending: isDeletingProject } = useDeleteProjectById(auth.payload.sub?.toString());
    const nameId = useId();
    const descriptionId = useId();
    const avatarId = useId();
    const readmeId = useId();

    const handleDeleteProject = (confirmed: boolean) => {
        if (!confirmed) {
            setDeleteDialogIsOpen(false);
            return;
        }

        if (!draft._id) return;

        deleteProject(draft._id, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'Project deleted successfully' });
                setDeleteDialogIsOpen(false);
                navigate('/projects?scope=mine');
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error deleting this project' });
            },
        });
    };

    return (
        <>
            <EditFormSection
                title="Details"
                description="Name, description, and avatar shown for this project."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={nameId} required>
                        Name
                    </FormLabel>
                    <TextField
                        id={nameId}
                        fullWidth
                        size="medium"
                        value={draft.name || ''}
                        onChange={(event) => updateField('name', event.target.value)}
                        placeholder="Project Name"
                        required
                    />
                    <FormLabel htmlFor={descriptionId}>Description</FormLabel>
                    <TextField
                        id={descriptionId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={4}
                        value={draft.desc || ''}
                        onChange={(event) => updateField('desc', event.target.value)}
                        placeholder="Describe this project"
                    />
                    <FormLabel htmlFor={avatarId}>Avatar</FormLabel>
                    <Stack spacing={1}>
                        <TextField
                            id={avatarId}
                            fullWidth
                            size="medium"
                            value={draft.avatar || ''}
                            onChange={(event) => updateField('avatar', event.target.value.trim())}
                            placeholder="Image URL of project avatar"
                        />
                        {draft.avatar && (
                            <Avatar
                                src={draft.avatar}
                                alt={draft.name}
                                variant="rounded"
                                sx={{ width: 120, height: 120, border: '1px solid', borderColor: 'divider' }}
                            />
                        )}
                    </Stack>
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="ReadMe"
                description="Markdown supported. Preview appears on the overview page."
                showDivider={false}
            >
                <PageSection layout="dualColumn">
                    <FormLabel htmlFor={readmeId}>ReadMe</FormLabel>
                    <TextField
                        id={readmeId}
                        fullWidth
                        size="medium"
                        multiline
                        minRows={8}
                        value={draft.readme || ''}
                        onChange={(event) => updateField('readme', event.target.value)}
                        placeholder="Project readme"
                    />
                </PageSection>
            </EditFormSection>

            {draft._id && (
                <EditFormSection
                    title="Delete project"
                    description="Permanently delete this project. This action cannot be undone."
                    showDivider={false}
                >
                    <PageSection layout="dualColumn">
                        <FormLabel>Delete project</FormLabel>
                        <Box>
                            <ConfirmationDialog
                                isOpen={deleteDialogIsOpen}
                                onClose={handleDeleteProject}
                                title="Are you sure you want to delete this project?"
                                modalContent="This action cannot be undone."
                                cancelButtonText="Cancel"
                                okButtonText="Delete"
                                isLoading={isDeletingProject}
                            />
                            <Button
                                color="error"
                                variant="contained"
                                disableElevation
                                startIcon={<Trash2 size={16} />}
                                onClick={() => setDeleteDialogIsOpen(true)}
                            >
                                Delete project
                            </Button>
                        </Box>
                    </PageSection>
                </EditFormSection>
            )}
        </>
    );
}

export default ProjectSettingsDetails;
