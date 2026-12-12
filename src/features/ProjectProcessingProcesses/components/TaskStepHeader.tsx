import TaskStatusIcon from '@/domains/task/TaskStatusIcon';
import useTaskStatusColor from '@/domains/task/useTaskStatusColor';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { Box, IconButton, Typography } from '@mui/material';
import { ChevronDown, ChevronUp } from 'lucide-react';

function TaskStepHeader({
    expanded,
    setExpanded,
    name,
    status,
}: {
    expanded: boolean;
    setExpanded: (expanded: boolean) => void;
    name: string | undefined;
    status: ETaskStatus;
}) {
    const { muiPaletteColor } = useTaskStatusColor(status);

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <Box
                sx={{
                    width: '30px',
                    height: '30px',
                    marginRight: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginY: '1rem',
                }}
            >
                <TaskStatusIcon iconSize={26} status={status} />
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: 'calc(100% - 40px)', // account for status icon
                }}
            >
                <Typography
                    variant="body1"
                    sx={{
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        marginBottom: '2px',
                    }}
                    color={muiPaletteColor}
                >
                    {name}
                </Typography>
                <IconButton onClick={() => setExpanded(!expanded)}>
                    {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                </IconButton>
            </Box>
        </Box>
    );
}

export default TaskStepHeader;
