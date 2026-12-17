import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Skeleton } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { dicompareBaseUrl, dicompareEditUrl } from './DicompareEmbed.helpers';
import { parseDicompareMessage } from './DicompareFrame.helpers';

interface Props {
    protocolId: string;
    /** with projectId and label, dicompare checks a session and can save a report for that visit type */
    projectId?: string;
    label?: string;
    version?: number;
    onSaved?: (version: number) => void;
    onReportSaved?: (report: string | null, status: string) => void;
}

/** dicompare inside a brainlife page. Only messages from this frame, from this origin, are believed. */
function DicompareFrame({ protocolId, projectId, label, version, onSaved, onReportSaved }: Props) {
    const frame = useRef<HTMLIFrameElement>(null);
    const [state, setState] = useState<{ status: 'loading' | 'ready' } | { status: 'failed'; message: string }>({
        status: 'loading',
    });
    const { mode, systemMode } = useColorScheme();
    const currentTheme = (mode === 'system' ? systemMode : mode) === 'dark' ? 'dark' : 'light';
    // read once: a theme toggle must not reload the frame and drop unsaved work
    const [theme, setTheme] = useState<'light' | 'dark' | null>(mode ? currentTheme : null);
    if (theme === null && mode) setTheme(currentTheme);
    const handlers = useRef({ onSaved, onReportSaved });
    handlers.current = { onSaved, onReportSaved };

    // a save moves the protocol to a new version; that must never change the address and reload the editor
    const opened = useRef({ key: '', version });
    const key = `${protocolId}|${projectId ?? ''}|${label ?? ''}`;
    if (opened.current.key !== key) opened.current = { key, version };
    const openedVersion = opened.current.version;

    const src = useMemo(
        () =>
            dicompareEditUrl({
                base: dicompareBaseUrl(import.meta.env.VITE_DICOMPARE_URL),
                warehouseUrl: import.meta.env.VITE_WAREHOUSE_API_URL,
                protocolId,
                projectId,
                label,
                version: openedVersion,
                embed: { theme: theme ?? 'light' },
            }),
        [protocolId, projectId, label, openedVersion, theme]
    );

    const [loadedSrc, setLoadedSrc] = useState(src);
    if (loadedSrc !== src) {
        setLoadedSrc(src);
        setState({ status: 'loading' });
    }

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (event.origin !== window.location.origin) return;
            if (!frame.current || event.source !== frame.current.contentWindow) return;
            const msg = parseDicompareMessage(event.data);
            if (!msg) return;
            if (msg.type === 'dicompare:ready') setState({ status: 'ready' });
            else if (msg.type === 'dicompare:open-failed') setState({ status: 'failed', message: msg.message });
            else if (msg.type === 'dicompare:saved') handlers.current.onSaved?.(msg.version);
            else handlers.current.onReportSaved?.(msg.report, msg.status);
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);

    return (
        <Box>
            {state.status === 'failed' ? <Alert severity="error">{state.message}</Alert> : null}
            {state.status === 'loading' ? <Skeleton variant="rounded" height={48} sx={{ mb: 1 }} /> : null}
            <Box
                component="iframe"
                ref={frame}
                key={src}
                src={src}
                title="dicompare"
                sx={{ width: '100%', height: 'calc(100vh - 170px)', minHeight: 480, border: 0, display: 'block' }}
            />
        </Box>
    );
}

export default DicompareFrame;
