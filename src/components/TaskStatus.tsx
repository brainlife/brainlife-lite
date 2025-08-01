import useShowTaskActions from '@/hooks/useShowTaskActions';
import useTaskStatusColor from '@/hooks/useTaskStatusColor';
import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Alert, AlertProps, AlertTitle, Box, LinearProgress, Typography } from '@mui/material';
import ButtonRemoveTask from './ButtonRemoveTask';
import ButtonRerunTask from './ButtonRerunTask';
import ButtonStopTask from './ButtonStopTask';
import TaskStatusIcon from './TaskStatusIcon';
import { calculateRemain } from './TaskStatusChakra';
import useGetAppById from '@/hooks/useGetAppById';
import { getId } from '@/utils/common';

function TaskStatus({ task }: { task: ITask }) {
    const { shouldShowRemoveButton, shouldShowRerunButton, shouldShowStopButton } = useShowTaskActions(task.status);
    const { muiPaletteColor } = useTaskStatusColor(task.status);
    const { data: app } = useGetAppById(getId(task.config?._app));
    const remaining = calculateRemain(task, app || undefined);

    return (
        <Alert
            severity={muiPaletteColor as AlertProps['severity']}
            slots={{
                icon: () => (
                    <TaskStatusIcon
                        status={task.status}
                        iconContainerBoxProps={{ sx: { padding: '7px 0', marginRight: '12px' } }}
                    />
                ),
            }}
            slotProps={{
                message: {
                    sx: {
                        flexGrow: 1,
                    },
                },
            }}
            sx={{ padding: '4px 8px' }}
            action={
                <Box sx={{ display: 'flex', marginRight: '8px' }}>
                    {shouldShowRerunButton && <ButtonRerunTask taskId={task._id} />}
                    {shouldShowStopButton && <ButtonStopTask taskId={task._id} />}
                    {shouldShowRemoveButton && (
                        <ButtonRemoveTask
                            taskId={task._id}
                            instanceId={task.instance_id}
                            groupId={task._group_id}
                            sx={{ marginLeft: '4px' }}
                        />
                    )}
                </Box>
            }
        >
            <AlertTitle style={{ textTransform: 'uppercase' }}>
                <Typography variant="body2">{task.status}</Typography>
            </AlertTitle>
            {(task.status === ETaskStatus.RUNNING || task.status === ETaskStatus.RUNNING_SYNC) && (
                <LinearProgress sx={{ marginBottom: '6px' }} value={remaining} variant="determinate" />
            )}
            <Typography variant="caption" sx={{ lineHeight: 'normal' }}>
                {task.status_msg}
            </Typography>
        </Alert>
    );

    // return (
    //     <Box>
    //         {task.status === ETaskStatus.FINISHED ? (
    //             <Alert
    //                 severity="success"
    //                 sx={{ padding: '0px 8px' }}
    //                 slotProps={{ message: { sx: { width: '100%' } } }}
    //             >
    //                 <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
    //                     <Box>
    //                         <Typography variant="caption" sx={{ lineHeight: 'normal' }}>
    //                             Successfully completed in 22.80 mins on quartz @ IU
    //                         </Typography>
    //                     </Box>
    //                     <Box sx={{ display: 'flex' }}>
    //                         <Box>
    //                             <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
    //                                 <RotateCw size={14} />
    //                             </IconButton>
    //                         </Box>
    //                         <Box>
    //                             <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
    //                                 <TrashIcon size={14} />
    //                             </IconButton>
    //                         </Box>
    //                     </Box>
    //                 </Box>
    //             </Alert>
    //         ) : task.status === ETaskStatus.REQUESTED ? (
    //             <Alert severity="info" sx={{ padding: '0px 8px' }} slotProps={{ message: { sx: { width: '100%' } } }}>
    //                 <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
    //                     <Box>
    //                         <Typography variant="caption" sx={{ lineHeight: 'normal' }}>
    //                             No resource available...
    //                         </Typography>
    //                     </Box>
    //                     <Box sx={{ display: 'flex' }}>
    //                         <Box>
    //                             <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
    //                                 <RotateCw size={14} />
    //                             </IconButton>
    //                         </Box>
    //                         <Box>
    //                             <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
    //                                 <TrashIcon size={14} />
    //                             </IconButton>
    //                         </Box>
    //                     </Box>
    //                 </Box>
    //             </Alert>
    //         ) : (
    //             <Box sx={{ display: 'flex', mt: 1 }}>
    //                 <Box sx={{ flexGrow: 1, marginRight: '1rem' }}>
    //                     <LinearProgress value={78} variant="determinate" />
    //                     <Typography
    //                         variant="body2"
    //                         sx={{ fontSize: '10px', lineHeight: 'normal', mt: 1 }}
    //                         className="line-clamp-1"
    //                     >
    //                         Synchronizing dependent task directory from Stager to quartz @ IU. Stage from archive
    //                     </Typography>
    //                 </Box>
    //                 <Box sx={{ display: 'flex' }}>
    //                     <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
    //                         <RotateCw size={14} />
    //                     </IconButton>
    //                     <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
    //                         <TrashIcon size={14} />
    //                     </IconButton>
    //                 </Box>
    //             </Box>
    //         )}
    //     </Box>
    // );
}

export default TaskStatus;
