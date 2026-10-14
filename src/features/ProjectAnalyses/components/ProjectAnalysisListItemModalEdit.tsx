import { taskQueries } from '@/hooks/taskQueries';
import useUpdateTaskById from '@hooks/useUpdateTaskById';
import {
    Alert,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Skeleton,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';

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

    const handleSave = () => {
        if (!taskId || nameIsInvalid) return;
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
        <Dialog
            open={isOpen}
            onClose={handleClose}
            fullWidth
            maxWidth="sm"
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: { borderRadius: 0.5 },
                },
            }}
        >
            <DialogTitle sx={{ px: 2.5, pt: 2.5, pb: 1 }}>
                <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600 }}>
                    Edit analysis
                </Typography>
            </DialogTitle>
            <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                {isLoading && (
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <Skeleton variant="rounded" height={40} />
                        <Skeleton variant="rounded" height={80} />
                    </Stack>
                )}
                {isError && (
                    <Alert severity="error" sx={{ mt: 1 }}>
                        There was an error loading this analysis.
                    </Alert>
                )}
                {!isLoading && !isError && (
                    <Stack spacing={2} sx={{ mt: 1 }}>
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
            </DialogContent>
            <Divider />
            <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: 'surfaceMuted' }}>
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
                    size="small"
                    variant="contained"
                    disableElevation
                    disabled={nameIsInvalid || isLoading || isError}
                    loading={isPending}
                    onClick={handleSave}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}

export default ProjectAnalysisListItemModalEdit;
