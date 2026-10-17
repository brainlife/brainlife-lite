import BaseModal from '@/components/Layout/BaseModal';
import { taskQueries } from '@/hooks/taskQueries';
import useUpdateTaskById from '@hooks/useUpdateTaskById';
import { Alert, Button, Skeleton, Stack, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { FormEvent, useEffect, useState } from 'react';

function ProjectAnalysisListItemModalEdit({
    taskId,
    isOpen,
    onClose,
}: {
    taskId: string | undefined;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { data, isLoading, isError } = useQuery(taskQueries.detail(taskId));
    const { enqueueSnackbar } = useSnackbar();
    const { mutate, isPending } = useUpdateTaskById();
    const [name, setName] = useState(data?.name);
    const [description, setDescription] = useState('');

    useEffect(() => {
        if (data?.name) setName(data.name);
        if (data?.desc) setDescription(data.desc);
    }, [data]);

    const nameIsInvalid = !(name || '').trim();

    const handleClose = () => {
        if (isPending) return;
        onClose();
    };

    const handleSave = (event?: FormEvent) => {
        event?.preventDefault();
        if (!taskId || nameIsInvalid || isPending) return;
        mutate(
            { _id: taskId, name, desc: description },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Analysis updated' });
                    onClose();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error updating this analysis' });
                },
            }
        );
    };

    return (
        <BaseModal
            open={isOpen}
            onClose={handleClose}
            title="Edit analysis"
            component="form"
            onSubmit={handleSave}
            body={
                <>
                    {isLoading && (
                        <Stack spacing={2}>
                            <Skeleton variant="rounded" height={40} />
                            <Skeleton variant="rounded" height={80} />
                        </Stack>
                    )}
                    {isError && <Alert severity="error">There was an error loading this analysis.</Alert>}
                    {!isLoading && !isError && (
                        <Stack spacing={2}>
                            <TextField
                                label="Name"
                                required
                                fullWidth
                                value={name ?? ''}
                                onChange={(event) => setName(event.target.value)}
                                error={nameIsInvalid}
                                helperText={nameIsInvalid ? 'Name cannot be empty' : undefined}
                                placeholder="Analysis name"
                                disabled={isPending}
                            />
                            <TextField
                                label="Description"
                                fullWidth
                                multiline
                                minRows={3}
                                value={description}
                                onChange={(event) => setDescription(event.target.value)}
                                placeholder="Analysis description"
                                disabled={isPending}
                            />
                        </Stack>
                    )}
                </>
            }
            actions={
                <>
                    <Button
                        size="small"
                        onClick={handleClose}
                        disabled={isPending}
                        color="inherit"
                        sx={{ color: 'text.secondary' }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        size="small"
                        variant="contained"
                        disableElevation
                        disabled={nameIsInvalid || isLoading || isError}
                        loading={isPending}
                    >
                        Save
                    </Button>
                </>
            }
        />
    );
}

export default ProjectAnalysisListItemModalEdit;
