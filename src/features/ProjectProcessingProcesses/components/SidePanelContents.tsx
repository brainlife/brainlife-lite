import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import CreateProcessModal from '@/features/ProjectProcessingPipeline/components/CreateProcessModal';
import { instanceQueries } from '@/hooks/instanceQueries';
import { taskQueries } from '@/hooks/taskQueries';
import useUpdateInstanceById from '@/hooks/useUpdateInstanceById';
import { Box, CircularProgress, IconButton, Stack, Stepper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Pencil, XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { memo, useState } from 'react';
import SidePanelContentsActions from './SidePanelContentsActions';
import SidePanelAppTask from './SidePanelTask';
import SidePanelNoAppTasks from './SidePanelNoAppTasks';

function SidePanelContents({
    selectedInstanceId,
    onCloseSidePanel,
}: {
    selectedInstanceId: string | undefined;
    onCloseSidePanel: () => void;
}) {
    const { processesSelectedTaskIds, toggleProcessesSelectedTask } = useProjectProcessingNavigation();
    const { data: instance, isLoading: instanceLoading } = useQuery(instanceQueries.byId(selectedInstanceId));
    const { enqueueSnackbar } = useSnackbar();
    const { mutate: updateInstance, isPending: renameIsPending } = useUpdateInstanceById();
    const [renameOpen, setRenameOpen] = useState(false);

    const { data: appTasks, isLoading: tasksLoading } = useQuery(taskQueries.byInstanceId.appTasks(selectedInstanceId));

    const isLoading = instanceLoading || tasksLoading;
    const ruleSubject = instance?.config?.rule_subject;
    const ruleSession = instance?.config?.rule_session;

    const handleRename = (name: string) => {
        if (!instance || !instance._id) return;
        updateInstance(
            { ...instance, desc: name },
            {
                onSuccess: () => {
                    setRenameOpen(false);
                    enqueueSnackbar({ variant: 'success', message: 'Process renamed' });
                },
                onError: () => {
                    enqueueSnackbar({ variant: 'error', message: 'There was an error renaming the process' });
                },
            }
        );
    };

    return (
        <Box sx={{ paddingX: '1rem', width: '100%', height: '100%', overflowY: 'auto' }}>
            <Stack spacing={0.5} sx={{ py: 1 }}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <SidePanelContentsActions instance={instance} />
                    <IconButton onClick={() => onCloseSidePanel()} aria-label="Close">
                        <XIcon color="red" size={18} />
                    </IconButton>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={0.5} minWidth={0}>
                    {ruleSubject || ruleSession ? (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            <Bot style={{ marginRight: '8px' }} size={20} />
                            {ruleSubject} {ruleSession ? `/ ${ruleSession}` : ''}
                        </Typography>
                    ) : (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            {instance?.desc}
                        </Typography>
                    )}
                    <IconButton
                        size="small"
                        aria-label="Rename"
                        disabled={!instance?._id || renameIsPending}
                        onClick={() => setRenameOpen(true)}
                    >
                        <Pencil size={16} />
                    </IconButton>
                </Stack>
            </Stack>
            <CreateProcessModal
                open={renameOpen}
                isLoading={renameIsPending}
                initialName={instance?.name || instance?.desc || ''}
                title="Rename process"
                submitLabel="Rename"
                description={
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }} gutterBottom>
                        Choose a name so you can find this process later.
                    </Typography>
                }
                onClose={() => setRenameOpen(false)}
                onSubmit={handleRename}
            />
            {isLoading ? (
                <CircularProgress />
            ) : (
                <>
                    {(appTasks?.length ?? 0) > 0 ? (
                        <Stepper
                            orientation="vertical"
                            nonLinear
                            sx={{
                                width: '100%',
                                marginBottom: '10rem',
                                '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                            }}
                        >
                            {(appTasks ?? []).map((appTask, index) => {
                                const taskId = appTask._id ?? String(index);
                                return (
                                    <SidePanelAppTask
                                        key={taskId}
                                        isSelected={processesSelectedTaskIds.includes(taskId)}
                                        onSelect={(selected) => toggleProcessesSelectedTask(taskId, selected)}
                                        appTask={appTask}
                                    />
                                );
                            })}
                        </Stepper>
                    ) : (
                        <Box>
                            <SidePanelNoAppTasks instanceId={selectedInstanceId} />
                        </Box>
                    )}
                </>
            )}
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
