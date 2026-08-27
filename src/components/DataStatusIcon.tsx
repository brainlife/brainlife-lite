import useTaskStatusColor from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, CircularProgress, Tooltip } from '@mui/material';
import { CheckCircle, Database, PauseCircle, ShieldCheck, ShieldX, XCircle } from 'lucide-react';
import { useMemo } from 'react';
import { EDatasetStatus } from '@/models/Dataset.model';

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
    const { color: archiveStatusColor } = useTaskStatusColor(
        archiveFailed ? ETaskStatus.FAILED : isArchived ? ETaskStatus.FINISHED : archiveStatus
    );

    const tooltipText = useMemo(() => {
        const isArchiving = archiveStatus === ETaskStatus.RUNNING;
        const isValidating = validateStatus === ETaskStatus.RUNNING;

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
    const RunIcon =
        runStatus === ETaskStatus.FINISHED ? CheckCircle : runStatus === ETaskStatus.STOPPED ? PauseCircle : XCircle;
    const { color: runStatusColor } = useTaskStatusColor(runStatus);

    return (
        <Tooltip title={tooltipText} placement="top">
            <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
                <RunIcon size={18} color={runStatusColor} style={{ marginRight: '14px' }} />
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'absolute',
                        right: 0,
                        top: '50%',
                        transform: 'translateY(-50%) translateX(-50%)',
                    }}
                >
                    <Box>
                        {archiveStatus === ETaskStatus.RUNNING ? (
                            <CircularProgress size={8} />
                        ) : (
                            <Database
                                size={10}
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
                                size={10}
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
