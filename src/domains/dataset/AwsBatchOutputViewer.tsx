import { prepareTaskHtml, signedTaskFile } from '@/domains/awsBatch/awsBatchOutput';
import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, Stack, Typography } from '@mui/material';
import axiosInstance from '@/app/axios.config';
import { ITaskFile } from '@/domains/taskFile/taskFileQueries';

export type AwsBatchOutputSource = { taskId: string; subdir?: string; entry?: string; mode: 'html' | 'raw' };
const api = (taskId: string, endpoint: string) => `${import.meta.env.VITE_AMARETTI_API_URL}task/${taskId}/${endpoint}`;
export default function AwsBatchOutputViewer({ source }: { source: AwsBatchOutputSource }) {
    const [path, setPath] = useState(source.subdir || '');
    const [revision, setRevision] = useState(0);
    const [files, setFiles] = useState<ITaskFile[]>([]);
    const [html, setHtml] = useState<string>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [downloadError, setDownloadError] = useState('');
    useEffect(() => {
        const controller = new AbortController();
        let cancelled = false;
        let timedOut = false;
        const timer = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, 30000);
        setLoading(true);
        setError('');
        setHtml(undefined);
        const load = async () => {
            try {
                if (source.mode === 'html') {
                    const entry = [source.subdir, source.entry || 'index.html'].filter(Boolean).join('/');
                    const url = await signedTaskFile(source.taskId, entry, controller.signal);
                    // Do not forward the Brainlife bearer token to S3.
                    const response = await fetch(url, { signal: controller.signal, credentials: 'omit' });
                    if (!response.ok) throw new Error(`Report download failed (HTTP ${response.status}).`);
                    const result = await prepareTaskHtml(
                        await response.text(),
                        source.taskId,
                        entry,
                        controller.signal
                    );
                    if (!cancelled) setHtml(result);
                } else {
                    const { data } = await axiosInstance.get<{ files: ITaskFile[] }>(api(source.taskId, 's3ls'), {
                        params: { p: path },
                        signal: controller.signal,
                        timeout: 20000,
                    });
                    if (!cancelled) setFiles(data.files || []);
                }
            } catch {
                if (!cancelled)
                    setError(
                        timedOut
                            ? 'Loading timed out. Please retry.'
                            : 'Unable to load this AWS Batch output. Check access or retry.'
                    );
            } finally {
                clearTimeout(timer);
                if (!cancelled) setLoading(false);
            }
        };
        void load();
        return () => {
            cancelled = true;
            clearTimeout(timer);
            controller.abort();
        };
    }, [source.taskId, source.subdir, source.entry, source.mode, path, revision]);
    const download = async (file: string) => {
        setDownloadError('');
        try {
            const url = await signedTaskFile(source.taskId, file);
            const link = document.createElement('a');
            link.href = url;
            link.rel = 'noopener noreferrer';
            link.target = '_blank';
            link.click();
        } catch {
            setDownloadError('Unable to open this file. Please retry.');
        }
    };
    return (
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Stack direction="row" spacing={1} sx={{ p: 1 }}>
                <Button size="small" onClick={() => setRevision((value) => value + 1)}>
                    Reload output
                </Button>
                {source.mode === 'html' && (
                    <Button
                        size="small"
                        onClick={() =>
                            void download([source.subdir, source.entry || 'index.html'].filter(Boolean).join('/'))
                        }
                    >
                        Open original HTML
                    </Button>
                )}
            </Stack>
            {loading && (
                <Box role="status" sx={{ p: 2 }}>
                    <CircularProgress size={24} /> Loading AWS Batch output…
                </Box>
            )}
            {error && <Alert severity="error">{error}</Alert>}
            {downloadError && <Alert severity="error">{downloadError}</Alert>}
            {!loading &&
                !error &&
                (source.mode === 'html' ? (
                    <iframe
                        title="AWS Batch HTML report"
                        srcDoc={html}
                        sandbox="allow-scripts allow-downloads allow-popups allow-popups-to-escape-sandbox"
                        referrerPolicy="no-referrer"
                        style={{ width: '100%', flex: 1, border: 0 }}
                    />
                ) : (
                    <Stack spacing={1} sx={{ p: 2, overflow: 'auto' }}>
                        <Typography variant="caption">/{path}</Typography>
                        {path && (
                            <Button onClick={() => setPath(path.split('/').slice(0, -1).join('/'))}>
                                Parent folder
                            </Button>
                        )}
                        {!files.length && <Typography>No files in this folder.</Typography>}
                        {files.map((file) => (
                            <Button
                                key={file.filename}
                                sx={{ justifyContent: 'flex-start' }}
                                onClick={() => {
                                    const next = [path, file.filename].filter(Boolean).join('/');
                                    if (file.directory) setPath(next);
                                    else void download(next);
                                }}
                            >
                                {file.directory ? 'Folder: ' : 'Open: '}
                                {file.filename}
                            </Button>
                        ))}
                    </Stack>
                ))}
        </Box>
    );
}
