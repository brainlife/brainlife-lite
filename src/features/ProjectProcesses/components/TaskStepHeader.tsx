import { ETaskStatus } from '@/models/Instance.model';
import { Box, CircularProgress, IconButton, Typography } from '@mui/material';
import { CheckCircle2, ChevronDown, ChevronUp, Clock } from 'lucide-react';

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
    return (
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
            <Box sx={{ width: '24px', height: '24px', marginRight: '1rem' }}>
                {status === ETaskStatus.FINISHED ? (
                    <CheckCircle2 color="green" />
                ) : status === ETaskStatus.REQUESTED ? (
                    <Clock style={{ color: 'var(--mui-palette-info-dark)' }} />
                ) : (
                    <CircularProgress size={18} color="info" style={{ padding: '4px' }} />
                )}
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
                    color={status === ETaskStatus.FINISHED ? 'success.main' : 'info.dark'}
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
