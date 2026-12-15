import { useAuth } from '@/app/AuthContext';
import useCreateProject from '@/domains/project/useCreateProject';
import { Box, Button, TextField } from '@mui/material';
import { enqueueSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BaseModal from '@/ui/Layout/BaseModal';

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
    const { auth, refreshJwt } = useAuth();
    const { mutate: createProject, isPending } = useCreateProject({ userId: auth.payload.sub?.toString(), refreshJwt });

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
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            title="Create project"
            description="Set up a workspace for neuroimaging data, processing pipelines, and analysis."
            component="form"
            onSubmit={handleCreateProject}
            body={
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
            }
            actions={
                <>
                    <Button onClick={handleClose} disabled={isPending} color="inherit" size="medium">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isTitleError || isDescriptionError}
                        loading={isPending}
                        size="medium"
                        variant="contained"
                        color="primary"
                    >
                        Create project
                    </Button>
                </>
            }
        />
    );
}

export default NewProjectModal;
