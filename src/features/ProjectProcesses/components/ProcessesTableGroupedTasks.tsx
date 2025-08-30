import { getColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ITask } from '@/models/Instance.model';
import { Box, Chip } from '@mui/material';

interface ProcessesTableGroupedTasksProps {
    tasks: ITask[];
}

function ProcessesTableGroupedTasks({ tasks }: ProcessesTableGroupedTasksProps) {
    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.3 }}>
            {tasks.map((task, index) => {
                const statusColor = getColorForTaskStatus(task.status);

                return (
                    <Chip
                        key={task._id || index}
                        label={task.name || task.service || 'Unknown Task'}
                        size="small"
                        variant="filled"
                        sx={{
                            fontSize: '10px',
                            minHeight: '0px',
                            height: '18px',
                            backgroundColor: statusColor,
                            borderColor: statusColor,
                            color: 'white',
                        }}
                        slotProps={{
                            label: { sx: { padding: '0px 5px' } },
                        }}
                    />
                );
            })}
        </Box>
    );
}

export default ProcessesTableGroupedTasks;
