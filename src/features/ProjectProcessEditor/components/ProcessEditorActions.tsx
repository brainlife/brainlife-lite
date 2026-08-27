import ConfirmationDialog from '@/components/ConfirmationDialog';
import AddDataModal from '@/features/ProjectPlayground/components/AddDataModal';
import ProcessEditorAddAppModal from '@/features/ProjectProcessEditor/components/ProcessEditorAddAppModal';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import useDeleteInstance from '@/hooks/useDeleteInstance';
import { IInstance, ITask } from '@/models/Instance.model';
import type { ProcessGraphDataNode } from '@/features/ProjectProcessEditor/processEditor.types';
import { Box, Button, Typography } from '@mui/material';
import { Plus, Trash } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';

function ProcessEditorActions({
    instance,
    dataNodes,
    tasksById,
}: {
    instance: IInstance;
    dataNodes: ProcessGraphDataNode[];
    tasksById: Map<string, ITask>;
}) {
    const instanceId = instance._id;
    const { enqueueSnackbar } = useSnackbar();
    const { goToProcesses } = useProjectProcessingNavigation();
    const { mutate: deleteInstance, isPending: deleteInstanceIsPending } = useDeleteInstance();
    const [addDataModalIsOpen, setAddDataModalIsOpen] = useState(false);
    const [addAppModalIsOpen, setAddAppModalIsOpen] = useState(false);
    const [deleteDialogIsOpen, setDeleteDialogIsOpen] = useState(false);

    const processName = instance.desc || instance.name || 'Process';

    const handleDelete = (ok: boolean) => {
        if (!ok || !instanceId) {
            setDeleteDialogIsOpen(false);
            return;
        }
        deleteInstance(
            { instanceId },
            {
                onSuccess: () => {
                    enqueueSnackbar({ variant: 'success', message: 'Process deleted' });
                    goToProcesses();
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error' });
                },
                onSettled: () => {
                    setDeleteDialogIsOpen(false);
                },
            }
        );
    };

    return (
        <Box
            sx={{
                px: 2,
                py: 1,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 2,
                flexShrink: 0,
            }}
        >
            <Typography variant="h6" sx={{ flexShrink: 0 }} noWrap>
                {processName}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
                <AddDataModal
                    instanceId={instanceId || ''}
                    isOpen={addDataModalIsOpen}
                    onClose={() => setAddDataModalIsOpen(false)}
                />
                <ProcessEditorAddAppModal
                    instance={instance}
                    dataNodes={dataNodes}
                    tasksById={tasksById}
                    isOpen={addAppModalIsOpen}
                    onClose={() => setAddAppModalIsOpen(false)}
                />
                <ConfirmationDialog
                    isLoading={deleteInstanceIsPending}
                    title="Are you sure you want to delete this process?"
                    modalContent="Process will be deleted permanently. This cannot be undone"
                    isOpen={deleteDialogIsOpen}
                    onClose={handleDelete}
                />
                <Button size="small" onClick={() => setAddDataModalIsOpen(true)} disableElevation>
                    <Plus size={16} style={{ marginRight: 8 }} />
                    Add Data
                </Button>
                <Button size="small" onClick={() => setAddAppModalIsOpen(true)} disableElevation>
                    <Plus size={16} style={{ marginRight: 8 }} />
                    Add App
                </Button>
                <Button
                    size="small"
                    color="error"
                    variant="outlined"
                    onClick={() => setDeleteDialogIsOpen(true)}
                    disableElevation
                >
                    <Trash size={16} style={{ marginRight: 8 }} />
                    Delete Process
                </Button>
            </Box>
        </Box>
    );
}

export default ProcessEditorActions;
