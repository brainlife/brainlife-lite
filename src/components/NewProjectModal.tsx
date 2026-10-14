import useCreateProject from '@/hooks/useCreateProject';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    TextField,
    Typography,
} from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';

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

    const resetForm = () => {
        setTitle('');
        setTitleTouched(false);
        setDescriptionTouched(false);
        setDescription('');
    };

    const handleClose = () => {
        if (isPending) return;
        resetForm();
        onClose();
    };

    const isTitleError = title.trim().length === 0;
    const isDescriptionError = description.trim().length === 0;

    const handleCreateProject = (event?: FormEvent) => {
        event?.preventDefault();
        setTitleTouched(true);
        setDescriptionTouched(true);
        if (isTitleError || isDescriptionError || isPending) {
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
                    resetForm();
                    onClose();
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
        <Dialog
            open={isOpen}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: 0.5,
                        border: '1px solid',
                        borderColor: 'divider',
                    },
                },
            }}
        >
            <form onSubmit={handleCreateProject}>
                <DialogTitle sx={{ px: 3, pt: 3, pb: 1 }}>
                    <Typography variant="h6" fontWeight="bold">
                        Create project
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mt: 0.75, lineHeight: 1.55, fontWeight: 400 }}
                    >
                        Set up a workspace for neuroimaging data, processing pipelines, and analysis.
                    </Typography>
                </DialogTitle>

                <DialogContent sx={{ px: 3, pt: 2, pb: 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                        <Box sx={{ mt: 1 }}>
                            <TextField
                                label="Title"
                                value={title}
                                onChange={(e) => {
                                    setTitleTouched(true);
                                    setTitle(e.target.value);
                                }}
                                error={isTitleError && titleTouched}
                                helperText={isTitleError && titleTouched ? 'A title is required' : undefined}
                                fullWidth
                                required
                                size="small"
                                autoFocus
                                placeholder="e.g. Longitudinal tractography study"
                                disabled={isPending}
                            />
                        </Box>
                        <Box>
                            <TextField
                                label="Description"
                                value={description}
                                onChange={(e) => {
                                    setDescriptionTouched(true);
                                    setDescription(e.target.value);
                                }}
                                error={isDescriptionError && descriptionTouched}
                                helperText={
                                    isDescriptionError && descriptionTouched
                                        ? 'A description is required'
                                        : 'Briefly note the study aims, cohort, or methods.'
                                }
                                fullWidth
                                required
                                multiline
                                minRows={3}
                                size="small"
                                placeholder="Describe the research question and planned analyses"
                                disabled={isPending}
                            />
                        </Box>
                    </Box>
                </DialogContent>

                <Divider />

                <DialogActions
                    sx={{
                        px: 3,
                        py: 1.5,
                        gap: 1,
                        bgcolor: 'surfaceMuted',
                    }}
                >
                    <Button onClick={handleClose} disabled={isPending} color="inherit" size="small">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isTitleError || isDescriptionError}
                        loading={isPending}
                        size="small"
                        disableElevation
                        variant="contained"
                        color="primary"
                    >
                        Create project
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default NewProjectModal;
