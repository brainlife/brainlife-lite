import { Alert, Button, CircularProgress, Stack, Typography } from '@mui/material';
import { isAxiosError } from 'axios';

interface QueryStatus {
    isFetching: boolean;
    isError: boolean;
}

interface CompatibleViewerSelectionStatusProps {
    related: QueryStatus & { refetch: () => unknown };
    files: QueryStatus & { error: unknown; refetch: () => unknown };
    problem: string;
}

export default function CompatibleViewerSelectionStatus({
    related,
    files,
    problem,
}: CompatibleViewerSelectionStatusProps) {
    return (
        <>
            {(related.isFetching || files.isFetching) && (
                <Stack direction="row" spacing={1}>
                    <CircularProgress size={18} />
                    <Typography role="status" variant="body2">
                        Finding datasets and files…
                    </Typography>
                </Stack>
            )}
            {related.isError && (
                <Alert severity="error" action={<Button onClick={() => void related.refetch()}>Retry</Button>}>
                    Could not load related project datasets.
                </Alert>
            )}
            {files.isError && (
                <Alert severity="error" action={<Button onClick={() => void files.refetch()}>Retry</Button>}>
                    {isAxiosError<{ message?: unknown }>(files.error) &&
                    typeof files.error.response?.data?.message === 'string'
                        ? files.error.response.data.message
                        : 'Could not read the selected dataset files.'}
                </Alert>
            )}
            <Alert severity="info">
                All selected files must already share the same spatial coordinates. Matching subjects does not verify
                registration, especially across sessions.
            </Alert>
            {!!problem && (
                <Alert
                    severity="warning"
                    action={
                        problem.startsWith('No supported image files') ? (
                            <Button disabled={files.isFetching} onClick={() => void files.refetch()}>
                                Refresh files
                            </Button>
                        ) : undefined
                    }
                >
                    {problem}
                </Alert>
            )}
        </>
    );
}
