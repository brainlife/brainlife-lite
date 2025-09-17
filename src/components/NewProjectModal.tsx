import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useCreateProject from '@/hooks/useCreateProject';

interface NewProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function NewProjectModal({ isOpen, onClose }: NewProjectModalProps) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [titleTouched, setTitleTouched] = useState(false);
    const [descriptionTouched, setDescriptionTouched] = useState(false);

    const navigate = useNavigate();
    const { mutate: createProject, isPending } = useCreateProject();

    const handleClose = () => {
        // Reset form state
        setTitle('');
        setTitleTouched(false);
        setDescriptionTouched(false);
        setDescription('');
        onClose();
    };

    const isTitleError = title.trim().length === 0;
    const isDescriptionError = description.trim().length === 0;

    const handleCreateProject = () => {
        if (isTitleError || isDescriptionError) {
            return;
        }

        createProject(
            {
                name: title.trim(),
                desc: description.trim(),
            },
            {
                onSuccess: (newProject) => {
                    enqueueSnackbar('Project created successfully!', { variant: 'success' });
                    handleClose();
                    navigate(`/projects/${newProject._id}`);
                },
                onError: (error) => {
                    console.error('Failed to create project:', error);
                    enqueueSnackbar('Failed to create project. Please try again.', { variant: 'error' });
                },
            }
        );
    };

    return (
        <Dialog open={isOpen} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Typography variant="h6">Create New Project</Typography>
            </DialogTitle>

            <DialogContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, padding: '6px 0' }}>
                    <TextField
                        label="Project Title"
                        value={title}
                        onChange={(e) => {
                            setTitleTouched(true);
                            setTitle(e.target.value);
                        }}
                        error={isTitleError && titleTouched}
                        helperText={isTitleError ? 'Project title is required' : ''}
                        fullWidth
                        required
                        placeholder="Enter project title"
                        disabled={isPending}
                    />

                    <TextField
                        label="Description"
                        value={description}
                        onChange={(e) => {
                            setDescriptionTouched(true);
                            setDescription(e.target.value);
                        }}
                        error={isDescriptionError && descriptionTouched}
                        helperText={isDescriptionError ? 'Project description is required' : ''}
                        fullWidth
                        required
                        multiline
                        rows={4}
                        placeholder="Enter project description"
                        disabled={isPending}
                    />
                </Box>
            </DialogContent>

            <DialogActions sx={{ padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between' }}>
                <Button onClick={handleClose} disabled={isPending} color="error" size="small" disableElevation>
                    Cancel
                </Button>
                <Button
                    disabled={isTitleError || isDescriptionError}
                    onClick={handleCreateProject}
                    loading={isPending}
                    sx={{ width: 'initial' }}
                    size="small"
                    disableElevation
                    variant="contained"
                    color="primary"
                >
                    Create Project
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default NewProjectModal;
