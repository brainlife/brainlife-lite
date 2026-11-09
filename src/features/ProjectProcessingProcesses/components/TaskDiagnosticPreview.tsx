import { useState } from 'react';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { ITaskDiagnosticPreview } from '@models/TaskDiagnostics.model';

interface Props {
    path: string;
    preview?: ITaskDiagnosticPreview;
    loading: boolean;
    error?: string;
    downloading: boolean;
    downloadError: string;
    onOffset: (offset?: number) => void;
    onDownload: () => void;
    onRetry: () => void;
}

export default function TaskDiagnosticPreview({
    path,
    preview,
    loading,
    error,
    downloading,
    downloadError,
    onOffset,
    onDownload,
    onRetry,
}: Props) {
    const [filter, setFilter] = useState('');
    const text = preview?.text || '';
    const visibleText = filter
        ? text
              .split('\n')
              .filter((line) => line.toLocaleLowerCase().includes(filter.toLocaleLowerCase()))
              .join('\n')
        : text;
    return (
        <Stack spacing={1.5}>
            <Typography variant="subtitle2" sx={{ overflowWrap: 'anywhere' }}>
                {path}
            </Typography>
            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Button size="small" onClick={onDownload} disabled={downloading}>
                    {downloading ? 'Preparing download…' : 'Download file'}
                </Button>
                {preview && !preview.binary && (
                    <>
                        <Button size="small" onClick={() => onOffset(0)}>
                            Beginning
                        </Button>
                        <Button size="small" onClick={() => onOffset(undefined)}>
                            End of log
                        </Button>
                        {preview.nextOffset != null && (
                            <Button size="small" onClick={() => onOffset(preview.nextOffset)}>
                                Next excerpt
                            </Button>
                        )}
                    </>
                )}
            </Stack>
            {downloadError && <Alert severity="error">Download failed: {downloadError}</Alert>}
            {loading && <Typography variant="body2">Loading file preview…</Typography>}
            {error && (
                <Alert severity="warning" action={<Button onClick={onRetry}>Retry</Button>}>
                    {error}
                </Alert>
            )}
            {preview?.binary ? (
                <Alert severity="info">This file cannot be previewed as text. Download it to inspect it.</Alert>
            ) : preview ? (
                <>
                    {preview.truncated && (
                        <Alert severity="info">
                            Showing a bounded excerpt starting at byte {preview.offset.toLocaleString()} of{' '}
                            {preview.size.toLocaleString()}. Download the file for the complete contents.
                        </Alert>
                    )}
                    <TextField
                        label="Filter loaded lines"
                        value={filter}
                        onChange={(event) => setFilter(event.target.value)}
                        size="small"
                        helperText="Filters this excerpt only; it does not search the entire file."
                    />
                    <Box
                        component="pre"
                        role="region"
                        tabIndex={0}
                        aria-label="Diagnostic file preview"
                        sx={{
                            p: 1.5,
                            bgcolor: 'action.hover',
                            whiteSpace: 'pre-wrap',
                            overflowWrap: 'anywhere',
                            maxHeight: 360,
                            overflow: 'auto',
                        }}
                    >
                        {filter && !visibleText
                            ? 'No matching lines in this excerpt.'
                            : visibleText || 'This file is empty.'}
                    </Box>
                </>
            ) : null}
        </Stack>
    );
}
