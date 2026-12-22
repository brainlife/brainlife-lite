import { ETaskStatus } from '@/domains/task/Task.model';
import { Alert, Typography } from '@mui/material';
import { useMemo } from 'react';

function ProjectAnalysisListItemAlert({ status_msg, status }: { status_msg?: string; status?: ETaskStatus }) {
    const alertStatus = useMemo(() => {
        if (status === ETaskStatus.REQUESTED || status === ETaskStatus.STOP_REQUESTED) {
            return 'info' as const;
        }
        if (status === ETaskStatus.FAILED || status === ETaskStatus.REMOVED) {
            return 'error' as const;
        }
        if (status === ETaskStatus.RUNNING || status === ETaskStatus.RUNNING_SYNC) {
            return 'success' as const;
        }
        return 'info' as const;
    }, [status]);

    const mappedStatusMsg = useMemo(() => {
        switch (status_msg) {
            case 'running':
                return 'Status: Active';
            case 'stopped':
            case 'not running':
                return '';
            case undefined:
            default:
                return status_msg;
        }
    }, [status_msg]);

    const showStatus = status && status !== ETaskStatus.STOP_REQUESTED && status !== ETaskStatus.STOPPED;
    if (!showStatus || (!mappedStatusMsg && status !== ETaskStatus.FAILED)) {
        return null;
    }

    return (
        <Alert severity={alertStatus} sx={{ borderRadius: 0, py: 0.25, px: 2 }}>
            {status === ETaskStatus.FAILED ? (
                <Typography
                    component="code"
                    variant="caption"
                    sx={{ fontFamily: 'monospace', whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                >
                    {status_msg}
                </Typography>
            ) : (
                <Typography variant="body2">{mappedStatusMsg}</Typography>
            )}
        </Alert>
    );
}

export default ProjectAnalysisListItemAlert;
