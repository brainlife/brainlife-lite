import ConfirmationDialog from '@/components/ConfirmationDialog';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import useDeleteProjectById from '@/hooks/useDeleteProjectById';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Avatar, Box, Button, Stack, TextField } from '@mui/material';
import { Trash2 } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ProjectSettingsDetails({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, updateField } = editForm;
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: deleteProject, isPending: isDeletingProject } = useDeleteProjectById();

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
                <PageSection>
                    <Stack spacing={2} mt={1}>
                        <TextField
                            fullWidth
                            size="medium"
                            label="Name"
                            value={draft.name || ''}
                            onChange={(event) => updateField('name', event.target.value)}
                            placeholder="Project Name"
                            required
                        />
                        <TextField
                            fullWidth
                            size="medium"
                            multiline
                            minRows={4}
                            label="Description"
                            value={draft.desc || ''}
                            onChange={(event) => updateField('desc', event.target.value)}
                            placeholder="Describe this project"
                        />
                        <TextField
                            fullWidth
                            size="medium"
                            label="Avatar"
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
                <PageSection>
                    <TextField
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
                    <PageSection>
                        <ConfirmationDialog
                            isOpen={deleteDialogIsOpen}
                            onClose={handleDeleteProject}
                            title="Are you sure you want to delete this project?"
                            modalContent="This action cannot be undone."
                            cancelButtonText="Cancel"
                            okButtonText="Delete"
                            isLoading={isDeletingProject}
                        />
                        <Box>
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
