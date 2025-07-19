import { IFlowchartTask } from '@/components/Flowchart/Flowchart.types';
import { Alert, Box, Chip, IconButton, LinearProgress, Typography } from '@mui/material';
import { GitBranch, RotateCw, TrashIcon } from 'lucide-react';
import SidePanelRunConfigs from './SidePanelTaskRunConfigs';
import SidePanelTaskRunLogs from './SidePanelTaskRunLogs';
import { ETaskStatus } from '@/models/Instance.model';
import TaskStatusChakra from '@/components/TaskStatusChakra';
import TaskStatus from '@/components/TaskStatus';

function SidePanelTaskRun({ appTask }: { appTask: IFlowchartTask }) {
    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    maxWidth: '100%',
                    marginBottom: '1rem',
                }}
            >
                {appTask.service && (
                    <Chip
                        label={appTask.service}
                        size="small"
                        sx={{
                            borderRadius: '4px',
                            fontSize: '10px',
                            maxHeight: '20px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    />
                )}
                {appTask.service_branch && (
                    <Typography
                        variant="caption"
                        sx={{
                            fontSize: '10px',
                            marginLeft: '0.5rem',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        <GitBranch size={10} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                        {appTask.service_branch}
                    </Typography>
                )}
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <TaskStatus task={appTask} />
            </Box>

            <Box sx={{ marginBottom: '1rem' }}>
                <SidePanelRunConfigs appTask={appTask} />
                <SidePanelTaskRunLogs appTask={appTask} />
            </Box>
            {/* <Box>
                <SidePanelTaskAppInputOutputs appTask={appTask} />
            </Box> */}
        </Box>
    );
}

export default SidePanelTaskRun;
