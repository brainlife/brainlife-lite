import { ETaskStatus } from '@/models/Instance.model';
import { Badge, Box, BoxProps, CircularProgress, Tooltip } from '@mui/material';
import {
    CheckCircle,
    CircleQuestionMark,
    CircleSlash,
    Hourglass,
    PauseCircle,
    Send,
    TriangleAlert,
    XCircle,
} from 'lucide-react';

function TaskStatusIcon({
    status,
    iconSize = 20,
    iconContainerBoxProps,
}: {
    status: ETaskStatus | unknown;
    iconSize?: number;
    iconContainerBoxProps?: BoxProps;
}) {
    switch (status) {
        case ETaskStatus.OK:
        case ETaskStatus.FINISHED:
            return (
                <Tooltip placement="top" title="Success">
                    <Box
                        sx={{ width: `${iconSize}px`, height: `${iconSize}px`, ...iconContainerBoxProps?.sx }}
                        {...iconContainerBoxProps}
                    >
                        <CheckCircle size={iconSize} color="green" />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.FAILED:
            return (
                <Tooltip placement="top" title="Failed">
                    <Box
                        sx={{ width: `${iconSize}px`, height: `${iconSize}px`, ...iconContainerBoxProps?.sx }}
                        {...iconContainerBoxProps}
                    >
                        <XCircle size={iconSize} color="red" />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.REMOVED:
            return (
                <Tooltip placement="top" title="Removed">
                    <Box
                        sx={{ width: `${iconSize}px`, height: `${iconSize}px`, ...iconContainerBoxProps?.sx }}
                        {...iconContainerBoxProps}
                    >
                        <CircleSlash size={iconSize} color="gray" />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.REMOVE_REQUESTED:
            return (
                <Tooltip placement="top" title="Remove Requested">
                    <Badge
                        badgeContent={<CircleSlash color="gray" size={Math.ceil(iconSize / 2)} />}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    >
                        <Box
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                                ...iconContainerBoxProps?.sx,
                            }}
                            {...iconContainerBoxProps}
                        >
                            <Send size={iconSize} color="gray" style={{ position: 'absolute' }} />
                        </Box>
                    </Badge>
                </Tooltip>
            );
        case ETaskStatus.STOPPED:
            return (
                <Tooltip placement="top" title="Stopped">
                    <Box
                        sx={{ width: `${iconSize}px`, height: `${iconSize}px`, ...iconContainerBoxProps?.sx }}
                        {...iconContainerBoxProps}
                    >
                        <PauseCircle size={iconSize} color="orange" />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.STOP_REQUESTED:
            return (
                <Tooltip placement="top" title="Remove Requested">
                    <Badge
                        badgeContent={<PauseCircle color="orange" size={Math.ceil(iconSize / 2)} />}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    >
                        <Box
                            sx={{
                                width: `${iconSize}px`,
                                height: `${iconSize}px`,
                                ...iconContainerBoxProps?.sx,
                            }}
                            {...iconContainerBoxProps}
                        >
                            <Send size={iconSize} color="orange" style={{ position: 'absolute' }} />
                        </Box>
                    </Badge>
                </Tooltip>
            );
        case ETaskStatus.WAITING:
            return (
                <Tooltip placement="top" title="Waiting">
                    <Box
                        sx={{
                            width: `${iconSize}px`,
                            height: `${iconSize}px`,
                            ...iconContainerBoxProps?.sx,
                        }}
                        {...iconContainerBoxProps}
                    >
                        <Hourglass size={iconSize} style={{ color: 'var(--mui-palette-info-main)' }} />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.RUNNING:
        case ETaskStatus.RUNNING_SYNC:
            return (
                <Tooltip placement="top" title="Running">
                    <Box
                        sx={{ width: `${iconSize}px`, height: `${iconSize}px`, ...iconContainerBoxProps?.sx }}
                        {...iconContainerBoxProps}
                    >
                        <CircularProgress size={iconSize - 2} />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.REQUESTED:
            return (
                <Tooltip placement="top" title="Requested">
                    <Box
                        sx={{
                            width: `${iconSize}px`,
                            height: `${iconSize}px`,
                            ...iconContainerBoxProps?.sx,
                        }}
                        {...iconContainerBoxProps}
                    >
                        <Send size={iconSize} style={{ color: 'var(--mui-palette-info-main)' }} />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.AMBIGUOUS:
            return (
                <Tooltip placement="top" title="User attention required">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px` }}>
                        <TriangleAlert size={iconSize} color="darkorange" />
                    </Box>
                </Tooltip>
            );
        case ETaskStatus.UNKNOWN:
        default:
            return (
                <Tooltip placement="top" title="Unknown">
                    <Box
                        sx={{
                            width: `${iconSize}px`,
                            height: `${iconSize}px`,
                            ...iconContainerBoxProps?.sx,
                        }}
                        {...iconContainerBoxProps}
                    >
                        <CircleQuestionMark size={iconSize} style={{ color: 'var(--mui-palette-warning-main)' }} />
                    </Box>
                </Tooltip>
            );
    }
}

export default TaskStatusIcon;
