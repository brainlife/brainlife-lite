import {
    Accordion,
    AccordionDetails,
    AccordionSummary,
    Alert,
    Box,
    Button,
    Divider,
    Stack,
    Typography,
} from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { ITask } from '@models/Instance.model';
import { apiError } from '@hooks/useAwsBatchLogs';
import { useTaskDiagnostics } from '../hooks/useTaskDiagnostics';
import TaskDiagnosticFiles from './TaskDiagnosticFiles';
import TaskDiagnosticPreview from './TaskDiagnosticPreview';

export default function TaskDiagnostics({ task }: { task: ITask }) {
    if (!task._id || !task.aws_job_id) return null;
    return (
        <TaskRunDiagnostics
            key={`${task._id}:${task.aws_job_id}`}
            task={task}
            taskId={task._id}
            runId={task.aws_job_id}
        />
    );
}

function TaskRunDiagnostics({ task, taskId, runId }: { task: ITask; taskId: string; runId: string }) {
    const state = useTaskDiagnostics(taskId, runId, task.status);
    const data = state.diagnosticsData;
    const summary = data?.summary;
    return (
        <Accordion defaultExpanded disableGutters variant="outlined">
            <AccordionSummary expandIcon={<ChevronDown />}>
                <Typography variant="body2">Diagnostics · explanation and files</Typography>
            </AccordionSummary>
            <AccordionDetails>
                <Stack spacing={2}>
                    <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                        <Typography variant="caption" sx={{ overflowWrap: 'anywhere' }}>
                            Run: {runId}
                        </Typography>
                        <Button
                            size="small"
                            disabled={state.diagnostics.isFetching}
                            onClick={() => void state.refresh()}
                        >
                            Refresh diagnostics
                        </Button>
                    </Stack>
                    {state.diagnostics.isLoading && <Typography variant="body2">Loading diagnostics…</Typography>}
                    {state.verificationError && (
                        <Alert severity="warning">
                            This task or its files changed. Previous diagnostics are hidden. Refresh the task to load
                            its current run.
                        </Alert>
                    )}
                    {state.diagnostics.error && (
                        <Alert severity="warning">
                            Diagnostics could not be loaded: {apiError(state.diagnostics.error).message}. CloudWatch
                            logs remain available below.
                        </Alert>
                    )}
                    {data?.uploadStatus === 'pending' && (
                        <Alert severity="info">
                            Diagnostic files are not ready yet. The run may still be processing or uploading; a stopped
                            runner may not have completed its upload. CloudWatch logs remain available below.
                        </Alert>
                    )}
                    {data && ['failed', 'partial'].includes(data.uploadStatus) && (
                        <Alert severity="warning">
                            The diagnostic upload {data.uploadStatus === 'partial' ? 'was incomplete' : 'failed'}. Files
                            cannot be verified for this run, so earlier outputs are hidden. Check CloudWatch for upload
                            errors.
                        </Alert>
                    )}
                    {data && data.provenance !== 'current' && data.uploadStatus !== 'pending' && (
                        <Alert severity="info">
                            No verified file inventory is available for this run. Older files may belong to another
                            attempt. Use the CloudWatch logs below; future runs with the updated runner will record file
                            provenance.
                        </Alert>
                    )}
                    {summary && (
                        <Stack spacing={1}>
                            <Alert severity={summary.kind === 'unknown' ? 'warning' : 'error'}>
                                <Typography variant="subtitle2">{summary.title}</Typography>
                                <Typography variant="body2">{summary.detail}</Typography>
                            </Alert>
                            {summary.nextSteps.length > 0 && (
                                <Box>
                                    <Typography variant="subtitle2">Next steps</Typography>
                                    <Box component="ul" sx={{ pl: 3, m: 0 }}>
                                        {summary.nextSteps.map((step) => (
                                            <li key={step}>{step}</li>
                                        ))}
                                    </Box>
                                </Box>
                            )}
                            {!!summary.evidence.length && (
                                <Typography variant="subtitle2">Supporting evidence</Typography>
                            )}
                            {summary.evidence.map((evidence, index) => (
                                <Box key={`${evidence.path}:${index}`}>
                                    <Button
                                        size="small"
                                        disabled={!state.available}
                                        onClick={() => state.openFile(evidence.path, evidence.offset)}
                                    >
                                        Open {evidence.path}
                                    </Button>
                                    <Box
                                        component="pre"
                                        sx={{
                                            p: 1,
                                            bgcolor: 'action.hover',
                                            whiteSpace: 'pre-wrap',
                                            overflowWrap: 'anywhere',
                                        }}
                                    >
                                        {evidence.text}
                                    </Box>
                                </Box>
                            ))}
                            {data.evidenceTruncated && (
                                <Typography variant="caption">
                                    This explanation uses bounded log excerpts; additional details may be elsewhere in
                                    the full logs.
                                </Typography>
                            )}
                        </Stack>
                    )}
                    {state.available && (
                        <>
                            <Divider />
                            <Typography variant="subtitle2">Saved diagnostic files</Typography>
                            {state.files.isLoading && <Typography variant="body2">Loading files…</Typography>}
                            {state.files.error && (
                                <Alert
                                    severity="warning"
                                    action={<Button onClick={() => void state.files.refetch()}>Retry</Button>}
                                >
                                    {apiError(state.files.error).message}
                                </Alert>
                            )}
                            {!state.files.isLoading && !state.files.error && (
                                <TaskDiagnosticFiles
                                    directory={state.directory}
                                    files={state.sortedFiles}
                                    selectedPath={state.selectedPath}
                                    hasMore={state.files.hasNextPage}
                                    loadingMore={state.files.isFetchingNextPage}
                                    onDirectory={state.openDirectory}
                                    onFile={state.openFile}
                                    onLoadMore={() => void state.files.fetchNextPage()}
                                />
                            )}
                            {state.selectedPath && (
                                <TaskDiagnosticPreview
                                    key={state.selectedPath}
                                    path={state.selectedPath}
                                    preview={state.preview.error ? undefined : state.preview.data}
                                    loading={state.preview.isLoading}
                                    error={state.preview.error ? apiError(state.preview.error).message : undefined}
                                    downloading={state.downloading}
                                    downloadError={state.downloadError}
                                    onOffset={state.setOffset}
                                    onDownload={() => void state.download()}
                                    onRetry={() => void state.preview.refetch()}
                                />
                            )}
                        </>
                    )}
                </Stack>
            </AccordionDetails>
        </Accordion>
    );
}
