import { useAuth } from '@/contexts/AuthContext';
import { getFileViewerId } from '@/features/Datatypes/DatatypePage.helpers';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useCreateDatatype from '@/hooks/useCreateDatatype';
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface NewDatatypeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

function NewDatatypeModal({ isOpen, onClose }: NewDatatypeModalProps) {
    const [name, setName] = useState('');
    const [nameTouched, setNameTouched] = useState(false);
    const [description, setDescription] = useState('');

    const navigate = useNavigate();
    const { auth } = useAuth();
    const { mutate: createDatatype, isPending } = useCreateDatatype();
    const {
        data: visualizers,
        isLoading: visualizersLoading,
        isError: visualizersError,
    } = useQuery({
        ...datatypeQueries.visualizers(),
        enabled: isOpen,
    });

    const isNameError = name.trim().length === 0;
    const fileViewerId = getFileViewerId(visualizers);

    const resetForm = () => {
        setName('');
        setNameTouched(false);
        setDescription('');
    };

    const handleClose = () => {
        if (isPending) return;
        resetForm();
        onClose();
    };

    const handleCreateDatatype = (event?: FormEvent) => {
        event?.preventDefault();
        setNameTouched(true);
        if (isNameError || isPending || visualizersLoading) return;

        if (visualizersError || !fileViewerId) {
            enqueueSnackbar({
                variant: 'error',
                message: 'The file viewer is not available, so this datatype cannot be created yet.',
            });
            return;
        }

        const creatorSub = auth.payload.sub?.toString();
        if (!creatorSub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a datatype' });
            return;
        }

        createDatatype(
            {
                name: name.trim(),
                desc: description.trim(),
                admins: [creatorSub],
                files: [],
                datatype_tags: [],
                uis: [fileViewerId],
                samples: [],
                validator: '',
                validator_branch: '',
                groupAnalysis: false,
            },
            {
                onSuccess: (createdDatatype) => {
                    enqueueSnackbar('Datatype created successfully!', { variant: 'success' });
                    resetForm();
                    onClose();
                    if (createdDatatype._id) {
                        navigate(`/datatypes/${createdDatatype._id}/settings`);
                    }
                },
                onError: (error) => {
                    console.error('Failed to create datatype:', error);
                    enqueueSnackbar('Failed to create datatype. Please try again.', { variant: 'error' });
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
            <form onSubmit={handleCreateDatatype}>
                <DialogTitle sx={{ px: 3, pt: 3, pb: 1 }}>Create datatype</DialogTitle>

                <DialogContent sx={{ px: 3, pt: 0, pb: 2 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                        Register a datatype that apps can accept as input and produce as output. You can add files,
                        tags, and a validator after it is created.
                    </Typography>
                    <Stack spacing={2.5} sx={{ mt: 2.5 }}>
                        <TextField
                            label="Name"
                            value={name}
                            onChange={(event) => {
                                setNameTouched(true);
                                setName(event.target.value);
                            }}
                            error={isNameError && nameTouched}
                            helperText={
                                isNameError && nameTouched ? 'A name is required' : 'For example, neuro/anat/t1w'
                            }
                            fullWidth
                            required
                            autoFocus
                            placeholder="neuro/anat/t1w"
                            disabled={isPending}
                        />
                        <TextField
                            label="Description"
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            fullWidth
                            multiline
                            minRows={3}
                            placeholder="Short description of this datatype"
                            disabled={isPending}
                        />
                    </Stack>
                </DialogContent>

                <Divider />

                <DialogActions
                    sx={{
                        px: 3,
                        py: 1.5,
                        gap: 1,
                        bgcolor: 'grey.50',
                    }}
                >
                    <Button onClick={handleClose} disabled={isPending} color="inherit" size="small">
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isNameError || visualizersLoading}
                        loading={isPending}
                        size="small"
                        disableElevation
                        variant="contained"
                        sx={{
                            bgcolor: 'section.datatypes',
                            '&:hover': {
                                bgcolor: 'section.datatypes',
                                backgroundImage: 'linear-gradient(rgba(255,255,255,0.14), rgba(255,255,255,0.14))',
                            },
                            '&.Mui-disabled': {
                                bgcolor: 'grey.100',
                                color: 'grey.400',
                                backgroundImage: 'none',
                            },
                        }}
                    >
                        Create datatype
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default NewDatatypeModal;
