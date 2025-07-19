import { ETaskStatus, ITask } from '@/models/Instance.model';
import { Box, Alert, IconButton, Typography, LinearProgress } from '@mui/material';
import { RotateCw, TrashIcon } from 'lucide-react';

function TaskStatus({ task }: { task: ITask }) {
    return (
        <Box>
            {task.status === ETaskStatus.FINISHED ? (
                <Alert
                    severity="success"
                    sx={{ padding: '0px 8px' }}
                    slotProps={{ message: { sx: { width: '100%' } } }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <Box>
                            <Typography variant="caption" sx={{ lineHeight: 'normal' }}>
                                Successfully completed in 22.80 mins on quartz @ IU
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex' }}>
                            <Box>
                                <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                                    <RotateCw size={14} />
                                </IconButton>
                            </Box>
                            <Box>
                                <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
                                    <TrashIcon size={14} />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                </Alert>
            ) : task.status === ETaskStatus.REQUESTED ? (
                <Alert severity="info" sx={{ padding: '0px 8px' }} slotProps={{ message: { sx: { width: '100%' } } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                        <Box>
                            <Typography variant="caption" sx={{ lineHeight: 'normal' }}>
                                No resource available...
                            </Typography>
                        </Box>
                        <Box sx={{ display: 'flex' }}>
                            <Box>
                                <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                                    <RotateCw size={14} />
                                </IconButton>
                            </Box>
                            <Box>
                                <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
                                    <TrashIcon size={14} />
                                </IconButton>
                            </Box>
                        </Box>
                    </Box>
                </Alert>
            ) : (
                <Box sx={{ display: 'flex', mt: 1 }}>
                    <Box sx={{ flexGrow: 1, marginRight: '1rem' }}>
                        <LinearProgress value={78} variant="determinate" />
                        <Typography
                            variant="body2"
                            sx={{ fontSize: '10px', lineHeight: 'normal', mt: 1 }}
                            className="line-clamp-1"
                        >
                            Synchronizing dependent task directory from Stager to quartz @ IU. Stage from archive
                        </Typography>
                    </Box>
                    <Box sx={{ display: 'flex' }}>
                        <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white' }}>
                            <RotateCw size={14} />
                        </IconButton>
                        <IconButton size="small" sx={{ bgcolor: 'primary.main', color: 'white', ml: 1 }}>
                            <TrashIcon size={14} />
                        </IconButton>
                    </Box>
                </Box>
            )}
        </Box>
    );
}

export default TaskStatus;
