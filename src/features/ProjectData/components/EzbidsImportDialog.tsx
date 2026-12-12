import BaseModal from '@/components/Layout/BaseModal';
import { ezbidsQueries } from '@/domains/ezbids/ezbidsQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { taskQueries } from '@/domains/task/taskQueries';
import useStartEzbidsImport from '@/domains/ezbids/useStartEzbidsImport';
import { Alert, Button, FormControlLabel, Link, Radio, RadioGroup, Stack, Typography } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const endedStatuses = new Set(['finished', 'failed', 'stopped', 'removed']);

function EzbidsImportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const queryClient = useQueryClient();
    const [sessionId, setSessionId] = useState('');
    const sessions = useQuery({ ...ezbidsQueries.finishedSessions(), enabled: open });
    const startImport = useStartEzbidsImport();
    const importTaskId = startImport.data?._id;
    // Not every install has live events: poll the import task until it ends.
    const importTask = useQuery({
        ...taskQueries.detail(importTaskId),
        refetchInterval: (query) => (endedStatuses.has(query.state.data?.status ?? '') ? false : 5000),
    });
    const importStatus = importTask.data?.status;

    useEffect(() => {
        if (importStatus !== 'finished') return;
        queryClient.invalidateQueries({ queryKey: ['datasets'] });
        queryClient.invalidateQueries({ queryKey: projectQueries.detail(projectId).queryKey });
    }, [importStatus, projectId, queryClient]);

    const handleDialogClose = () => {
        setSessionId('');
        startImport.reset();
        onClose();
    };
    const handleImportClick = () => {
        if (project) startImport.mutate({ project, sessionId });
    };
    const ezbidsUrl = import.meta.env.VITE_EZBIDS_URL;

    const sessionPicker = (
        <Stack gap={1.5}>
            {ezbidsUrl && (
                <Typography variant="body2">
                    To convert new scans,{' '}
                    <Link href={ezbidsUrl} target="_blank" rel="noopener">
                        open ezBIDS
                    </Link>
                    .
                </Typography>
            )}
            {sessions.isLoading && <Typography variant="body2">Loading your ezBIDS sessions…</Typography>}
            {sessions.isError && <Alert severity="error">Could not reach ezBIDS.</Alert>}
            {sessions.data?.length === 0 && <Alert severity="info">You have no finished ezBIDS sessions yet.</Alert>}
            {!!sessions.data?.length && (
                <RadioGroup value={sessionId} onChange={(event) => setSessionId(event.target.value)}>
                    {sessions.data.map((session) => (
                        <FormControlLabel
                            key={session._id}
                            value={session._id}
                            control={<Radio size="small" />}
                            label={`Converted ${new Date(session.finalize_finish_date ?? session.create_date ?? '').toLocaleString()} (session ${session._id})`}
                        />
                    ))}
                </RadioGroup>
            )}
            {startImport.isError && <Alert severity="error">{startImport.error.message}</Alert>}
        </Stack>
    );
    const importProgress = (
        <Stack gap={1}>
            <Typography variant="body2">Import: {importStatus ?? 'requested'}</Typography>
            {importTask.data?.status_msg && (
                <Typography variant="caption" sx={{ whiteSpace: 'pre-wrap' }}>
                    {importTask.data.status_msg}
                </Typography>
            )}
            {importStatus === 'finished' && <Alert severity="success">The data is in this project.</Alert>}
            {importStatus && endedStatuses.has(importStatus) && importStatus !== 'finished' && (
                <Alert severity="error">The import did not finish.</Alert>
            )}
        </Stack>
    );

    return (
        <BaseModal
            open={open}
            onClose={handleDialogClose}
            title="Upload Data from ezBIDS"
            description="Choose a session converted in ezBIDS. Its BIDS data becomes data objects in this project."
            body={importTaskId ? importProgress : sessionPicker}
            actions={
                <>
                    <Button onClick={handleDialogClose}>{importTaskId ? 'Close' : 'Cancel'}</Button>
                    {!importTaskId && (
                        <Button
                            variant="contained"
                            disabled={!sessionId || !project || startImport.isPending}
                            onClick={handleImportClick}
                        >
                            Import
                        </Button>
                    )}
                </>
            }
        />
    );
}

export default EzbidsImportDialog;
