import useTaskStatusColor from '@/domains/task/useTaskStatusColor';
import { EDatasetStatus } from '@/domains/dataset/Dataset.model';
import { ETaskStatus } from '@/domains/task/Task.model';
import { Box, CircularProgress, Tooltip } from '@mui/material';
import { Database, ShieldCheck, ShieldX } from 'lucide-react';
import { useMemo } from 'react';
import TaskStatusIcon from '@/domains/taskRun/TaskStatusIcon';

function DataStatusIcon({
    datasetStatus,
    shouldArchive,
    shouldValidate,
    validateStatus,
    archiveStatus,
    runStatus,
}: {
    datasetStatus?: EDatasetStatus;
    shouldValidate?: boolean;
    shouldArchive?: boolean;
    validateStatus?: ETaskStatus;
    archiveStatus?: ETaskStatus;
    runStatus?: ETaskStatus;
}) {
    const { color: validateStatusColor } = useTaskStatusColor(validateStatus);

    // dataset status should override any archive status
    const isArchived =
        datasetStatus === EDatasetStatus.ARCHIVED ||
        (archiveStatus === ETaskStatus.FINISHED && datasetStatus !== EDatasetStatus.FAILED);
    const archiveFailed =
        datasetStatus === EDatasetStatus.FAILED ||
        (archiveStatus === ETaskStatus.FAILED && datasetStatus !== EDatasetStatus.ARCHIVED);

    const validateFailed = validateStatus === ETaskStatus.FAILED;
    const isValidated = validateStatus === ETaskStatus.FINISHED;
    let displayedArchiveStatus = archiveStatus;
    if (archiveFailed) displayedArchiveStatus = ETaskStatus.FAILED;
    else if (isArchived) displayedArchiveStatus = ETaskStatus.FINISHED;
    const { color: archiveStatusColor } = useTaskStatusColor(displayedArchiveStatus);

    const tooltipText = useMemo(() => {
        const isArchiving = archiveStatus === ETaskStatus.RUNNING;
        const isValidating = validateStatus === ETaskStatus.RUNNING;

        // eslint-disable-next-line @typescript-eslint/switch-exhaustiveness-check -- switch (true) is a chain of conditions, so there are no values to list
        switch (true) {
            case !shouldValidate && !shouldArchive && !isArchived:
                return 'Data has been generated and is active (if you do not save the data, it will be automatically deleted)';
            case isArchived && isValidated:
                return 'Data has been validated and saved';
            case isArchived && validateFailed:
                return 'Validation failed but the data was saved';
            case archiveFailed && isValidated:
                return 'Validation was successful but storage failed';
            case archiveFailed && validateFailed:
                return 'Validation and storage failed';
            case isArchiving:
                return 'Storing data...';
            case isValidating:
                return 'Validating data...';
            case isArchived:
                return 'Data has been saved';
            case isValidated:
                return 'Data has been validated';
            case archiveFailed:
                return 'Storage failed';
            case validateFailed:
                return 'Validation failed';
            default:
                return '';
        }
    }, [
        archiveFailed,
        archiveStatus,
        isArchived,
        isValidated,
        shouldArchive,
        shouldValidate,
        validateFailed,
        validateStatus,
    ]);

    const ValidateIcon = validateStatus === ETaskStatus.FINISHED ? ShieldCheck : ShieldX;

    return (
        <Tooltip title={tooltipText} placement="top">
            <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                {runStatus === ETaskStatus.RUNNING ? (
                    <CircularProgress size={18} />
                ) : (
                    <TaskStatusIcon status={runStatus} iconSize={18} />
                )}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'absolute',
                        top: '40%',
                        left: '100%',
                        transform: 'translateY(-50%) translateX(-15%)',
                    }}
                >
                    <Box>
                        {archiveStatus === ETaskStatus.RUNNING ? (
                            <CircularProgress size={8} />
                        ) : (
                            <Database
                                size={8}
                                color={archiveStatusColor}
                                style={{
                                    visibility: shouldArchive || isArchived || archiveFailed ? 'visible' : 'hidden',
                                }}
                            />
                        )}
                    </Box>
                    <Box>
                        {validateStatus === ETaskStatus.RUNNING ? (
                            <CircularProgress size={8} />
                        ) : (
                            <ValidateIcon
                                size={8}
                                color={validateStatusColor}
                                style={{
                                    visibility: shouldValidate || isValidated || validateFailed ? 'visible' : 'hidden',
                                }}
                            />
                        )}
                    </Box>
                </Box>
            </Box>
        </Tooltip>
    );
}

export default DataStatusIcon;
