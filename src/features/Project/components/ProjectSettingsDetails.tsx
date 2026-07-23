import ConfirmationDialog from '@/components/ConfirmationDialog';
import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import useDeleteProjectById from '@/hooks/useDeleteProjectById';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Avatar, Button, Stack, TextField } from '@mui/material';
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
        <EditFormSection title="Details" description="Project name, description, avatar, and readme.">
            <EditFormField label="Project Details" required showDivider>
                <TextField
                    fullWidth
                    size="medium"
                    label="Name"
                    sx={{ mt: 2 }}
                    value={draft.name || ''}
                    onChange={(event) => updateField('name', event.target.value)}
                    placeholder="Project Name"
                    required
                />
                <TextField
                    fullWidth
                    size="medium"
                    multiline
                    minRows={3}
                    sx={{ mt: 3 }}
                    label="Description"
                    value={draft.desc || ''}
                    onChange={(event) => updateField('desc', event.target.value)}
                    placeholder="Describe this project"
                />
            </EditFormField>

            <EditFormField label="Avatar" helperText="Image URL for the project avatar." showDivider>
                <Stack spacing={1.5}>
                    <TextField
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
            </EditFormField>

            <EditFormField
                label="ReadMe"
                helperText="Markdown supported. Preview appears on the overview page."
                showDivider
            >
                <TextField
                    fullWidth
                    size="medium"
                    multiline
                    minRows={8}
                    value={draft.readme || ''}
                    onChange={(event) => updateField('readme', event.target.value)}
                    placeholder="Project readme"
                />
            </EditFormField>

            {draft._id && (
                <EditFormField
                    label="Delete Project"
                    helperText="Permanently delete this project. This action cannot be undone."
                    showDivider
                >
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
                        onClick={() => setDeleteDialogIsOpen(true)}
                    >
                        <Trash2 size={14} style={{ marginRight: '4px' }} />
                        Delete project
                    </Button>
                </EditFormField>
            )}
        </EditFormSection>
    );
}

export default ProjectSettingsDetails;
