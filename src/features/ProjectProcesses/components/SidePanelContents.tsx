import useGetInstanceById from '@/hooks/useGetInstanceById';
import useGetProjectById from '@/hooks/useGetProjectById';
import { Box, IconButton, Skeleton, Stepper, Typography } from '@mui/material';
import { Bot, Shapes, XIcon } from 'lucide-react';
import { memo, useContext, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import useGetInstancesAndAppTasksFromGroupId from '../hooks/useGetInstancesAndAppTasksFromGroupId';
import SidePanelTask from './SidePanelTask';
import { SidePanelActionsContext } from '../Contexts/SidePanelContext';
import { ITask } from '@/models/Instance.model';
import { Table } from '@tanstack/react-table';

type SelectionType = { type: 'playground' | 'pipeline'; id: string } | null;

function SidePanelContents({
    selectedItem,
    onCloseSidePanel,
    table,
}: {
    selectedItem: SelectionType;
    onCloseSidePanel: () => void;
    table: Table<ITask>;
}) {
    const context = useContext(SidePanelActionsContext);
    useEffect(() => {
        if (context?.expanded && !selectedItem) {
            context.close();
        } else if (!context?.expanded && selectedItem) {
            context?.open();
        }
    }, [context, selectedItem]);

    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { data: instancesTasks } = useGetInstancesAndAppTasksFromGroupId(data?.group_id);

    // Get the selected task or undefined if not pipeline
    const selectedTask = useMemo(() => {
        if (!selectedItem || selectedItem.type !== 'pipeline') return undefined;
        try {
            return table.getRow(selectedItem.id).original;
        } catch (e) {
            return undefined;
        }
    }, [selectedItem, table]);

    // Get selected playground or undefined if not playground
    const selectedPlayground = useMemo(() => {
        if (!selectedItem || selectedItem.type !== 'playground' || !data?.pipelines?.playgroundConfig?.playgrounds)
            return undefined;
        return data.pipelines.playgroundConfig.playgrounds.find((playground) => playground._id === selectedItem.id);
    }, [selectedItem, data?.pipelines?.playgroundConfig?.playgrounds]);

    // Get appTasks for selected pipeline task or playground
    const appTasks = useMemo(() => {
        let instanceTasks;
        if (selectedItem?.type === 'pipeline') {
            instanceTasks = instancesTasks?.pipeline.find(
                (instanceTasks) => instanceTasks.instance._id === selectedTask?.instance_id
            );
        } else {
            instanceTasks = (instancesTasks?.playground ?? []).find(
                (instanceTasks) => instanceTasks.instance._id === selectedPlayground?.instanceId
            );
        }
        return instanceTasks?.tasks ?? [];
    }, [instancesTasks, selectedItem, selectedPlayground, selectedTask]);

    const { data: instance, isLoading: getInstanceIsLoading } = useGetInstanceById(selectedTask?.instance_id ?? '');
    const ruleSubject = instance?.config?.rule_subject;
    const ruleSession = instance?.config?.rule_session;

    if (getInstanceIsLoading) {
        return (
            <Box sx={{ width: '100%', padding: '1rem' }}>
                <Skeleton height="60px" width="100%" />
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
                <Box sx={{ margin: '1rem 0', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                    <Box sx={{ display: 'flex', width: '100%' }}>
                        <Skeleton sx={{ marginRight: '1rem' }} variant="circular" width="40px" height="40px" />
                        <Skeleton height="40px" width="80%" />
                    </Box>
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                    <Skeleton height="40px" width="calc(100% - 55px)" />
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ paddingX: '1rem', width: '100%', height: '100%', overflowY: 'auto' }}>
            <Box style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0' }}>
                <Box>
                    {selectedItem?.type === 'playground' && selectedPlayground ? (
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }} color="primary">
                            <Shapes style={{ marginRight: '8px' }} size={20} />
                            {selectedPlayground.name}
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
                    <IconButton onClick={() => onCloseSidePanel()}>
                        <XIcon color="red" size={18} />
                    </IconButton>
                </Box>
            </Box>
            <Stepper
                orientation="vertical"
                nonLinear
                sx={{
                    width: '100%',
                    marginBottom: '3rem',
                    '.MuiStepConnector-root, .MuiStepContent-root': { marginLeft: '14px' },
                }}
            >
                {appTasks.map((appTask, index) => {
                    return (
                        <SidePanelTask
                            key={appTask?._id || index}
                            isSelected={selectedTask?._id === appTask?._id}
                            appTask={appTask}
                        />
                    );
                })}
            </Stepper>
        </Box>
    );
}

const Memoized = memo(SidePanelContents);
export default Memoized;
