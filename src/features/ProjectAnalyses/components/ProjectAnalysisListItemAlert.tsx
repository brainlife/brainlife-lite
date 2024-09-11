import { Alert, AlertIcon, Box, Code, Text } from '@chakra-ui/react';
import { useMemo } from 'react';
import { BrainlifeGALauncherStatusMessage } from '@features/ProjectAnalyses/components/ProjectAnalysisListItemButton';
import { ETaskStatus } from '@/models/Instance.model';

function ProjectAnalysisListItemAlert({ status_msg, status }: { status_msg?: string; status?: ETaskStatus }) {
    const alertStatus = useMemo(() => {
        const lowerCaseStatusMessage = (status_msg || '').toLocaleLowerCase();

        if (
            status === ETaskStatus.REQUESTED ||
            status === ETaskStatus.STOP_REQUESTED ||
            lowerCaseStatusMessage === BrainlifeGALauncherStatusMessage.WAITING_FOR_PORT ||
            lowerCaseStatusMessage === BrainlifeGALauncherStatusMessage.SERVICE_STARTED
        ) {
            return 'info';
        } else if (status === ETaskStatus.FAILED || status === ETaskStatus.REMOVED) {
            return 'error';
        } else if (status === ETaskStatus.RUNNING || status === ETaskStatus.RUNNING_SYNC) {
            return 'success';
        } else if (status === ETaskStatus.STOPPED) {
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

    const showStatus = status && status !== ETaskStatus.STOP_REQUESTED;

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
