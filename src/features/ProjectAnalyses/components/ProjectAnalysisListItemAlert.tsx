import { Alert, AlertIcon, Box, Code, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { BrainlifeGALauncherStatusMessage } from '@features/ProjectAnalyses/components/ProjectAnalysisListItemButton';

export enum TaskStatus {
    requested = 'requested',
    stop_requested = 'stop_requested',
    stopped = 'stopped',
    failed = 'failed',
    running = 'running',
    running_sync = 'running_sync',
    removed = 'removed',
}

function ProjectAnalysisListItemAlert({ status_msg, status }: { status_msg?: string; status?: TaskStatus }) {
    const alertStatus = useMemo(() => {
        const lowerCaseStatusMessage = (status_msg || '').toLocaleLowerCase();

        if (
            status === TaskStatus.requested ||
            status === TaskStatus.stop_requested ||
            lowerCaseStatusMessage === BrainlifeGALauncherStatusMessage.WAITING_FOR_PORT ||
            lowerCaseStatusMessage === BrainlifeGALauncherStatusMessage.SERVICE_STARTED
        ) {
            return 'info';
        } else if (status === TaskStatus.failed || status === TaskStatus.removed) {
            return 'error';
        } else if (status === TaskStatus.running || status === TaskStatus.running_sync) {
            return 'success';
        } else if (status === TaskStatus.stopped) {
            return undefined;
        } else {
            return 'info';
        }
    }, [status, status_msg]);

    /**
     * These statuses are taken from the brainlife/ga-launcher service
     */
    const mappedStatusMsg = useMemo(() => {
        switch (status_msg) {
            case 'running':
                return 'Status: Active';
            case 'stopped':
            case 'not running':
                return '';
            default:
                return status_msg;
        }
    }, [status_msg]);

    const showStatus = status && status !== TaskStatus.stopped;

    return (
        <Box w="100%">
            {showStatus && (
                <Alert status={alertStatus}>
                    <Box display="flex">
                        {/* {alertStatus === 'info' && <Spinner position="absolute" speed="1s" color="blue.500" />} */}
                        <AlertIcon marginLeft="2px" />
                    </Box>
                    {status === 'failed' ? <Code>{status_msg}</Code> : <Text fontSize="sm">{mappedStatusMsg}</Text>}
                </Alert>
            )}
        </Box>
    );
}

export default ProjectAnalysisListItemAlert;
