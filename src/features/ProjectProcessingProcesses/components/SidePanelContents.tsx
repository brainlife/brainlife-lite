import ResolveAmbiguousCasesTaskPrompt from '@/features/ProjectProcessingSummary/components/ResolveAmbiguousCasesTaskPrompt';
import { instanceTasksCompositeQueries } from '@/hooks/instanceTasksCompositeQueries';
import { projectQueries } from '@/hooks/projectQueries';
import { IInstance, ITask } from '@/models/Instance.model';
import { isAutomation } from '@/utils/instance.helpers';
import { Box, Button, IconButton, Stepper, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Table } from '@tanstack/react-table';
import { Bot, Shapes, XIcon } from 'lucide-react';
import { memo, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SidePanelTask from './SidePanelTask';
import { TProcessesSelectionType } from '../hooks/useProcessesSidePanelState';

function SidePanelContents({
    selectedItem,
    onCloseSidePanel,
    table,
}: {
    selectedItem: TProcessesSelectionType | undefined;
    onCloseSidePanel: () => void;
    table: Table<ITask>;
}) {
    const navigate = useNavigate();

    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { data: instancesTasks, isLoading } = useQuery(instanceTasksCompositeQueries.group.id(data?.group_id));

    const selected = useMemo(() => {
        if (!selectedItem || isLoading) return undefined;

        try {
            if (selectedItem.type === 'pipeline') {
                return table.getRow(selectedItem.id).original;
            } else if (selectedItem.type === 'playground') {
                return instancesTasks?.find((x) => x.instance._id === selectedItem.id)?.instance;
            } else if (selectedItem.type === 'ambiguous') {
                return table.getRow(selectedItem.id).original; // this is our "fake" task
            }
        } catch {
            return undefined;
        }
    }, [instancesTasks, isLoading, selectedItem, table]);

    // Get appTasks for selected pipeline task or playground
    const instanceTasks = useMemo(() => {
        const pipelineInstanceTasks = instancesTasks?.filter((x) => isAutomation(x.instance)) ?? [];
        const playgroundInstanceTasks = instancesTasks?.filter((x) => !isAutomation(x.instance)) ?? [];

        let instanceTasks;
        if (selectedItem?.type === 'pipeline') {
            instanceTasks = pipelineInstanceTasks.find(
                (instanceTasks) => instanceTasks.instance._id === (selected as ITask)?.instance_id
            );
        } else if (selectedItem?.type === 'playground') {
            instanceTasks = playgroundInstanceTasks.find(
                (instanceTasks) => instanceTasks.instance._id === (selected as IInstance)?._id
            );
        }
        return instanceTasks;
    }, [instancesTasks, selected, selectedItem?.type]);

    // If either the instance is deleted, or a task is deleted and is the only one in the instance,
    // we want to close the side panel as there is nothing to show anymore. The table row corresponding
    // to this SidePanelContent will no longer exist
    useEffect(() => {
        if (!instancesTasks || isLoading) return;
        if (selectedItem?.type === 'pipeline' && instanceTasks === undefined) {
            onCloseSidePanel();
        }
    }, [instanceTasks, instancesTasks, isLoading, onCloseSidePanel, selectedItem?.type]);

    const ruleSubject = instanceTasks?.instance?.config?.rule_subject;
    const ruleSession = instanceTasks?.instance?.config?.rule_session;
    const selectedProcessName =
        selectedItem?.type === 'playground'
            ? (selected as IInstance | undefined)?.name || (selected as IInstance | undefined)?.desc || 'Process'
            : undefined;

    return (
        <Box sx={{ paddingX: '1rem', width: '100%', height: '100%', overflowY: 'auto' }}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0' }}>
                <Box>
                    {selectedItem?.type === 'playground' ? (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            <Shapes style={{ marginRight: '8px' }} size={20} />
                            {selectedProcessName}
                        </Typography>
                    ) : selectedItem?.type === 'ambiguous' ? (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            <Bot style={{ marginRight: '8px' }} size={20} />
                            Resolve Ambiguous Case
                        </Typography>
                    ) : (
                        (ruleSubject || ruleSession) && (
                            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                                <Bot style={{ marginRight: '8px' }} size={20} />
                                {ruleSubject} {ruleSession ? `/ ${ruleSession}` : ''}
                            </Typography>
                        )
                    )}
                </Box>
                <Box>
                    {selectedItem?.type === 'playground' && (
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            disableElevation
                            onClick={() => {
                                onCloseSidePanel();
                                navigate(`/projects/${projectId}/processing/processes/${selectedItem.id}/playground`);
                            }}
                            sx={{ marginRight: '8px' }}
                        >
                            Edit
                        </Button>
                    )}
                    <IconButton onClick={() => onCloseSidePanel()}>
                        <XIcon color="red" size={18} />
                    </IconButton>
                </Box>
            </Box>
            {selectedItem?.type === 'ambiguous' ? (
                <Box sx={{ padding: '0rem 1rem' }}>
                    <ResolveAmbiguousCasesTaskPrompt task={selected as ITask} onClose={onCloseSidePanel} />
                </Box>
            ) : (instanceTasks?.tasks.length ?? 0) === 0 ? (
                <Typography variant="body1" color="warning">
                    No tasks
                </Typography>
            ) : (
                <Stepper
                    orientation="vertical"
                    nonLinear
                    sx={{
                        width: '100%',
                        marginBottom: '3rem',
                        '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                    }}
                >
                    {(instanceTasks?.tasks ?? []).map((appTask, index) => {
                        return (
                            <SidePanelTask
                                key={appTask?._id || index}
                                isSelected={selected?._id === appTask?._id} // if a playground is selected, this will just be false
                                appTask={appTask}
                            />
                        );
                    })}
                </Stepper>
            )}
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
