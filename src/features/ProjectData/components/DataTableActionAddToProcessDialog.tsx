import { buildProcessEditorPath } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext.helpers';
import { instanceQueries } from '@/hooks/instanceQueries';
import { projectQueries } from '@/hooks/projectQueries';
import useCreateProcess from '@/hooks/useCreateProcess';
import useStageData from '@/hooks/useStageData';
import { IInstance } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import {
    Autocomplete,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormControlLabel,
    OutlinedInput,
    Radio,
    RadioGroup,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function getProcessLabel(instance: IInstance): string {
    return instance.desc || instance.name || 'Untitled process';
}

function DataTableActionAddToProcessDialog({
    open,
    datasetIds,
    onClose,
}: {
    open: boolean;
    datasetIds: string[];
    onClose: () => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const { data: project } = useQuery({
        ...projectQueries.detail(projectId),
        enabled: open && !!projectId,
    });
    const { data: processes = [], isLoading: processesAreLoading } = useQuery({
        ...instanceQueries.project.active(project?.group_id),
        enabled: open && project?.group_id != null,
    });
    const { mutateAsync: createProcess, isPending: createProcessIsPending } = useCreateProcess(projectId);
    const { mutateAsync: stageData, isPending: stageDataIsPending } = useStageData();

    const [mode, setMode] = useState<'existing' | 'new'>('existing');
    const [selectedProcess, setSelectedProcess] = useState<IInstance | null>(null);
    const [newProcessName, setNewProcessName] = useState('');

    const isSubmitting = createProcessIsPending || stageDataIsPending;
    const trimmedName = newProcessName.trim();
    const processOptions = useMemo(() => {
        return processes
            .filter((instance): instance is IInstance & { _id: string } => !!instance._id)
            .sort((left, right) => {
                const groupOrder = Number(isAutomation(left)) - Number(isAutomation(right));
                if (groupOrder !== 0) return groupOrder;
                return getProcessLabel(left).localeCompare(getProcessLabel(right), undefined, {
                    numeric: true,
                    sensitivity: 'base',
                });
            });
    }, [processes]);

    useEffect(() => {
        if (open) return;
        setMode('existing');
        setSelectedProcess(null);
        setNewProcessName('');
    }, [open]);

    const datasetCount = datasetIds.length;
    const canSubmit =
        datasetCount > 0 &&
        !!projectId &&
        !isSubmitting &&
        (mode === 'existing' ? !!selectedProcess?._id : trimmedName.length > 0);

    const handleClose = () => {
        if (isSubmitting) return;
        onClose();
    };

    const handleSubmit = async (event?: FormEvent) => {
        event?.preventDefault();
        if (!canSubmit || datasetCount === 0 || !projectId) return;

        try {
            let instanceId = selectedProcess?._id;
            if (mode === 'new') {
                const created = await createProcess({ name: trimmedName });
                instanceId = created.instance._id;
            }
            if (!instanceId) throw new Error('No process id');

            await stageData({ instanceId, datasetIds });
            enqueueSnackbar({ variant: 'success', message: 'Data added to process' });
            onClose();
            navigate(buildProcessEditorPath(projectId, instanceId));
        } catch {
            enqueueSnackbar({ variant: 'error', message: 'There was an error adding this data to a process' });
        }
    };

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
            onClick={(event) => event.stopPropagation()}
            slotProps={{ paper: { elevation: 0, sx: { borderRadius: 0.5 } } }}
        >
            <form onSubmit={handleSubmit}>
                <DialogTitle sx={{ px: 2.5, pt: 2.5, pb: 1 }}>
                    <Typography variant="subtitle1" component="div" sx={{ fontWeight: 600, lineHeight: 1.35, pr: 1 }}>
                        Add to process
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55, mb: 2 }}>
                        {datasetCount === 1
                            ? 'Stage this dataset into a process, then open the process editor.'
                            : `Stage these ${datasetCount} datasets into a process, then open the process editor.`}
                    </Typography>
                    <RadioGroup
                        value={mode}
                        onChange={(event) => setMode(event.target.value as 'existing' | 'new')}
                        sx={{ mb: 2 }}
                    >
                        <FormControlLabel
                            value="existing"
                            control={<Radio size="small" />}
                            disabled={isSubmitting}
                            label={<Typography variant="body2">Add to an existing process</Typography>}
                        />
                        <FormControlLabel
                            value="new"
                            control={<Radio size="small" />}
                            disabled={isSubmitting}
                            label={<Typography variant="body2">Create a new process</Typography>}
                        />
                    </RadioGroup>
                    {mode === 'existing' ? (
                        <Autocomplete
                            size="small"
                            options={processOptions}
                            loading={processesAreLoading}
                            disabled={isSubmitting}
                            value={selectedProcess}
                            onChange={(_, value) => setSelectedProcess(value)}
                            getOptionLabel={getProcessLabel}
                            groupBy={(instance) => (isAutomation(instance) ? 'Created by rule' : 'Custom')}
                            isOptionEqualToValue={(option, value) => option._id === value._id}
                            noOptionsText={processesAreLoading ? 'Loading processes' : 'No processes found'}
                            renderInput={(params) => <TextField {...params} placeholder="Search processes" autoFocus />}
                        />
                    ) : (
                        <FormControl fullWidth>
                            <OutlinedInput
                                autoFocus
                                size="small"
                                placeholder="Process name"
                                value={newProcessName}
                                disabled={isSubmitting}
                                onChange={(event) => setNewProcessName(event.target.value)}
                            />
                        </FormControl>
                    )}
                </DialogContent>
                <Divider />
                <DialogActions sx={{ px: 2.5, py: 1.5, gap: 1, bgcolor: 'surfaceMuted' }}>
                    <Button
                        size="small"
                        onClick={handleClose}
                        disabled={isSubmitting}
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
                        disabled={!canSubmit}
                        loading={isSubmitting}
                    >
                        Add and open editor
                    </Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}

export default DataTableActionAddToProcessDialog;
