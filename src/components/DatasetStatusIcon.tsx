import { Badge, Box, CircularProgress, Tooltip } from '@mui/material';
import { CheckIcon, CircleQuestionMark, CircleSlash, Database, Hourglass, XIcon } from 'lucide-react';
import { EDatasetStatus } from './TaskDataArchiveStatus';

export const DatasetStatusColor = {
    [EDatasetStatus.RUNNING]: 'var(--mui-palette-primary-main)',
    [EDatasetStatus.STORED]: 'green',
    [EDatasetStatus.FAILED]: 'red',
    [EDatasetStatus.FAILED_BUT_APP_SUCCEEDED]: 'red',
    [EDatasetStatus.FAILED_BUT_STORED]: 'red',
    [EDatasetStatus.REMOVED]: 'gray',
    [EDatasetStatus.TEMPORARILY_STORED]: '#18a0cc',
    [EDatasetStatus.UNKNOWN]: 'gray',
    [EDatasetStatus.WAITING]: '#18a0cc',
};

function DatasetStatusIcon({
    status = EDatasetStatus.UNKNOWN,
    iconSize = 20,
}: {
    status?: EDatasetStatus;
    iconSize?: number;
}) {
    const color = DatasetStatusColor[status];

    switch (status) {
        case EDatasetStatus.TEMPORARILY_STORED:
            return (
                <Tooltip title="Data active (if you do not store this data, it will be automatically removed)">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <Badge
                            badgeContent={
                                <CheckIcon
                                    size={Math.floor(iconSize * (2 / 4))}
                                    color={color}
                                    style={{ position: 'absolute', left: 8 }}
                                />
                            }
                        >
                            <Database size={iconSize} color={color} />
                        </Badge>
                    </Box>
                </Tooltip>
            );
        case EDatasetStatus.STORED:
            return (
                <Tooltip title="Data stored">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <Badge
                            badgeContent={
                                <CheckIcon
                                    size={Math.floor(iconSize * (2 / 4))}
                                    color={color}
                                    style={{ position: 'absolute', left: 8 }}
                                />
                            }
                        >
                            <Database size={iconSize} color={color} />
                        </Badge>
                    </Box>
                </Tooltip>
            );
        case EDatasetStatus.FAILED_BUT_STORED:
        case EDatasetStatus.FAILED_BUT_APP_SUCCEEDED:
        case EDatasetStatus.FAILED:
            return (
                <Tooltip title="Failed to save data">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <Badge
                            badgeContent={
                                <XIcon
                                    size={Math.floor(iconSize * (2 / 4))}
                                    color={color}
                                    style={{ position: 'absolute', left: 8 }}
                                />
                            }
                        >
                            <Database size={iconSize} color={color} />
                        </Badge>
                    </Box>
                </Tooltip>
            );
        case EDatasetStatus.REMOVED:
            return (
                <Tooltip title="Data inactive">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <CircleSlash size={iconSize} color={color} />
                    </Box>
                </Tooltip>
            );
        case EDatasetStatus.RUNNING:
            return (
                <Tooltip title="Saving data">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <CircularProgress size={iconSize - 4} sx={{ color: color }} />
                    </Box>
                </Tooltip>
            );
        case EDatasetStatus.UNKNOWN:
            return (
                <Tooltip title="Unknown status">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <CircleQuestionMark size={iconSize} color={color} />
                    </Box>
                </Tooltip>
            );
        case EDatasetStatus.WAITING:
            return (
                <Tooltip title="Waiting for data">
                    <Box sx={{ width: `${iconSize}px`, height: `${iconSize}px`, display: 'flex' }}>
                        <Hourglass size={iconSize} color={color} />
                    </Box>
                </Tooltip>
            );
        default:
            break;
    }
}

export default DatasetStatusIcon;
