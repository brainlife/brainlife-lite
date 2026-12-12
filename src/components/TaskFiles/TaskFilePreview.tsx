import { Box, Button, IconButton, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';
import { RefreshCcw, X } from 'lucide-react';
import TextPreviewDialog from '@components/TextPreviewDialog';
import { isTextPreviewableFile } from '@components/TextPreviewDialog.helpers';
import { TaskFileRunProps } from '@/domains/taskFile/useTaskFileList';
import { useTaskFilePreview } from '@/domains/taskFile/useTaskFilePreview';

interface Props extends TaskFileRunProps {
    path: string;
    size?: number;
    onDownload: () => void;
    onClose: () => void;
}

export default function TaskFilePreview({ onDownload, onClose, ...props }: Props) {
    const previewable = isTextPreviewableFile(props.path);
    const preview = useTaskFilePreview({ ...props, enabled: previewable });
    const data = preview.data;
    if (preview.invalidated) return null;

    return (
        <Box role="region" aria-label={`File preview: ${props.path}`}>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="flex-end">
                {previewable && (
                    <Tooltip title="Refresh preview">
                        <span>
                            <IconButton
                                size="small"
                                aria-label="Refresh preview"
                                disabled={preview.loading || (!!preview.error && !preview.canRetry)}
                                onClick={preview.refresh}
                            >
                                <RefreshCcw size={16} />
                            </IconButton>
                        </span>
                    </Tooltip>
                )}
                <Tooltip title="Close preview">
                    <IconButton size="small" aria-label="Close preview" onClick={onClose}>
                        <X size={16} />
                    </IconButton>
                </Tooltip>
            </Stack>
            {preview.loading && <LinearProgress aria-label="Loading file preview" />}
            {(!previewable || data?.binary) && (
                <Stack spacing={1} alignItems="flex-start">
                    <Typography variant="body2" color="text.secondary">
                        This file cannot be displayed as text. Download it to view its contents.
                    </Typography>
                    <Button size="small" onClick={onDownload}>
                        Download file
                    </Button>
                </Stack>
            )}
            {preview.error && (
                <Stack spacing={1} alignItems="flex-start">
                    <Typography variant="body2" color="text.secondary">
                        {preview.error}
                    </Typography>
                    <Stack direction="row" spacing={1}>
                        {preview.canRetry && (
                            <Button size="small" onClick={preview.refresh}>
                                Retry preview
                            </Button>
                        )}
                        <Button size="small" onClick={onDownload}>
                            Download file
                        </Button>
                    </Stack>
                </Stack>
            )}
            {data && !data.binary && (
                <>
                    {data.truncated && (
                        <Stack spacing={1}>
                            <Typography variant="caption" color="text.secondary">
                                Showing part of the file, starting at byte {data.offset.toLocaleString()} of{' '}
                                {data.size.toLocaleString()}. Search and copy apply to this excerpt.
                                {props.path.toLowerCase().endsWith('.json') && ' Partial JSON is shown as text.'}
                            </Typography>
                            <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                                <Button
                                    size="small"
                                    onClick={preview.goToStart}
                                    disabled={preview.loading || data.offset === 0}
                                >
                                    Start of file
                                </Button>
                                <Button
                                    size="small"
                                    onClick={preview.previousPage}
                                    disabled={preview.loading || !preview.canPrevious}
                                >
                                    Previous excerpt
                                </Button>
                                <Button
                                    size="small"
                                    onClick={preview.nextPage}
                                    disabled={preview.loading || !preview.canNext}
                                >
                                    Next excerpt
                                </Button>
                                <Button
                                    size="small"
                                    onClick={preview.goToEnd}
                                    disabled={preview.loading || !preview.canNext}
                                >
                                    End of file
                                </Button>
                            </Stack>
                        </Stack>
                    )}
                    <Box sx={{ height: 440, minWidth: 0 }}>
                        <TextPreviewDialog
                            key={`${props.taskId}:${props.awsRunId || ''}:${props.path}:${data.offset}`}
                            embedded
                            open
                            sourceUrl={null}
                            fileName={props.path}
                            preview={{ content: data.text, contentType: data.contentType, byteLength: data.byteLength }}
                            lineNumbers={data.offset === 0 ? 'on' : 'off'}
                            allowJsonFormatting={!data.truncated}
                            onDownload={onDownload}
                            onClose={onClose}
                        />
                    </Box>
                </>
            )}
        </Box>
    );
}
