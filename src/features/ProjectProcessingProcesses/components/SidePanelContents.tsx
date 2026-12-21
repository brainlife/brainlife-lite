import { buildProcessGraph } from '@/domains/instance/useProcessEditorGraph.graph';
import useProcessEditorSetup from '@/domains/instance/useProcessEditorSetup';
import { useProjectProcessingNavigation } from '@/app/ProjectProcessingNavigationContext';
import CreateProcessModal from '@/domains/instance/CreateProcessModal';
import { instanceQueries } from '@/domains/instance/instanceQueries';
import useUpdateInstanceById from '@/domains/instance/useUpdateInstanceById';
import type { ITask } from '@/domains/instance/Instance.model';
import type { ProcessGraph } from '@/domains/instance/ProcessGraph.model';
import { Box, CircularProgress, IconButton, Stack, Stepper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Bot, Pencil, XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { memo, useMemo, useState } from 'react';
import SidePanelContentsActions from './SidePanelContentsActions';
import SidePanelNoAppTasks from './SidePanelNoAppTasks';
import SidePanelAppTask from './SidePanelTask';

function SidePanelTaskList({
    isLoading,
    appTasks,
    stagingTasks,
    graph,
    tasksById,
    selectedTaskIds,
    onTaskSelect,
}: {
    isLoading: boolean;
    appTasks: ITask[];
    stagingTasks: ITask[];
    graph: ProcessGraph;
    tasksById: Map<string, ITask>;
    selectedTaskIds: string[];
    onTaskSelect: (taskId: string, selected: boolean) => void;
}) {
    if (isLoading) return <CircularProgress />;

    if (appTasks.length > 0) {
        return (
            <Stepper
                orientation="vertical"
                nonLinear
                sx={{
                    width: '100%',
                    marginBottom: '10rem',
                    '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                }}
            >
                {appTasks.map((appTask, index) => {
                    const taskId = appTask._id ?? String(index);
                    return (
                        <SidePanelAppTask
                            key={taskId}
                            isSelected={selectedTaskIds.includes(taskId)}
                            onSelect={(selected) => onTaskSelect(taskId, selected)}
                            appTask={appTask}
                            graph={graph}
                            tasksById={tasksById}
                        />
                    );
                })}
            </Stepper>
        );
    }

    return (
        <Box>
            <SidePanelNoAppTasks stagingTasks={stagingTasks} />
        </Box>
    );
}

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

    const {
        tasks,
        datasets,
        datatypesMap,
        tasksById,
        isLoading: graphLoading,
    } = useProcessEditorSetup(selectedInstanceId);
    const graph = useMemo(() => buildProcessGraph(tasks, datasets, datatypesMap), [datasets, datatypesMap, tasks]);

    const appTasks = useMemo(() => {
        return graph.nodes.flatMap((node) => {
            if (node.kind !== 'app') return [];
            const task = tasksById.get(node.taskId);
            return task ? [task] : [];
        });
    }, [graph.nodes, tasksById]);

    const stagingTasks = useMemo(() => {
        const seen = new Set<string>();
        return graph.nodes.flatMap((node) => {
            if (node.kind !== 'data' || node.role !== 'staging') return [];
            if (seen.has(node.producerTaskId)) return [];
            seen.add(node.producerTaskId);
            const task = tasksById.get(node.producerTaskId);
            return task ? [task] : [];
        });
    }, [graph.nodes, tasksById]);

    const isLoading = instanceLoading || graphLoading;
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
                    <SidePanelContentsActions
                        instance={instance}
                        graph={graph}
                        tasksById={tasksById}
                        isLoading={graphLoading}
                    />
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
            <SidePanelTaskList
                isLoading={isLoading}
                appTasks={appTasks}
                stagingTasks={stagingTasks}
                graph={graph}
                tasksById={tasksById}
                selectedTaskIds={processesSelectedTaskIds}
                onTaskSelect={toggleProcessesSelectedTask}
            />
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
