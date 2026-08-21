import ConfirmationDialog from '@/components/ConfirmationDialog';
import { EditFormField } from '@/components/EditForm/EditFormField';
import EditFormSection from '@/components/EditForm/EditFormSection';
import useDeleteProjectById from '@/hooks/useDeleteProjectById';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Avatar, Box, Button, Stack, TextField, Typography } from '@mui/material';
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
                <Stack spacing={1.5}>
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
                </Stack>
            </EditFormField>

            <EditFormField label="Avatar" helperText="Image URL for the project avatar." showDivider>
                <Box
                    sx={{
                        display: 'grid',
                        gap: 1.5,
                        gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) 160px' },
                        alignItems: 'start',
                    }}
                >
                    <TextField
                        fullWidth
                        size="medium"
                        value={draft.avatar || ''}
                        onChange={(event) => updateField('avatar', event.target.value.trim())}
                        placeholder="Image URL of project avatar"
                    />
                    {draft.avatar && (
                        <Box
                            sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 0.5,
                                p: 1,
                                border: '1px solid',
                                borderColor: '#e8edf3',
                                borderRadius: 2,
                                bgcolor: '#fafbfd',
                            }}
                        >
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontSize: '0.72rem' }}>
                                Preview
                            </Typography>
                            <Avatar
                                src={draft.avatar}
                                alt={draft.name}
                                variant="rounded"
                                sx={{ width: 120, height: 120, border: '1px solid', borderColor: 'divider' }}
                            />
                        </Box>
                    )}
                </Box>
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
                <EditFormField label="Delete Project" showDivider>
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1.5,
                            p: 1.25,
                            border: '1px solid',
                            borderColor: '#f1d6d8',
                            borderRadius: 2,
                            bgcolor: '#fffafa',
                        }}
                    >
                        <Typography variant="caption" sx={{ color: '#7a1f2b', fontSize: '0.72rem', fontWeight: 600 }}>
                            This action permanently deletes the project and cannot be undone.
                        </Typography>
                        <Button
                            color="error"
                            variant="contained"
                            disableElevation
                            onClick={() => setDeleteDialogIsOpen(true)}
                        >
                            <Trash2 size={14} style={{ marginRight: '4px' }} />
                            Delete project
                        </Button>
                    </Box>
                    <ConfirmationDialog
                        isOpen={deleteDialogIsOpen}
                        onClose={handleDeleteProject}
                        title="Are you sure you want to delete this project?"
                        modalContent="This action cannot be undone."
                        cancelButtonText="Cancel"
                        okButtonText="Delete"
                        isLoading={isDeletingProject}
                    />
                </EditFormField>
            )}
        </EditFormSection>
    );
}

export default ProjectSettingsDetails;
