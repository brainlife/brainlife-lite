import BaseModal from '@/components/Layout/BaseModal';
import { useAuth } from '@/contexts/AuthContext';
import { getFileViewerId } from '@/features/Datatypes/DatatypePage.helpers';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useCreateDatatype from '@/hooks/useCreateDatatype';
import { Button, Stack, TextField } from '@mui/material';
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
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            title="Create datatype"
            description="Register a datatype that apps can accept as input and produce as output. You can add files, tags, and a validator after it is created."
            component="form"
            onSubmit={handleCreateDatatype}
            body={
                <Stack spacing={2.5}>
                    <TextField
                        label="Name"
                        value={name}
                        onChange={(event) => {
                            setNameTouched(true);
                            setName(event.target.value);
                        }}
                        error={isNameError && nameTouched}
                        helperText={isNameError && nameTouched ? 'A name is required' : 'For example, neuro/anat/t1w'}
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
            }
            actions={
                <>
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
                        color="primary"
                    >
                        Create datatype
                    </Button>
                </>
            }
        />
    );
}

export default NewDatatypeModal;
