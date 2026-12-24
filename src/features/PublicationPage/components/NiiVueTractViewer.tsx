import { Box } from '@mui/material';
import { useEffect, useMemo, useRef } from 'react';

export interface NiiVueTractFile {
    url: string;
    name: string;
    size?: number;
}

interface NiiVueTractViewerProps {
    datatype: string;
    files: NiiVueTractFile[];
}

const LEGACY_UI_URL = (import.meta.env.VITE_LEGACY_UI_URL || 'https://brainlife.io').replace(/\/$/, '');
const NIIVUE_UI_URL = `${LEGACY_UI_URL}/ui/niivue/`;

// The deployed viewer reads bundle lists for these two datatypes as a checklist (`meshes`);
// single-file tractograms (trx, trk) are read from `files`.
const CHECKLIST_DATATYPES = ['neuro/tcks', 'neuro/track/tck'];

export function buildNiiVueTractConfig(datatype: string, files: NiiVueTractFile[], origin: string) {
    const absolute = files.map((file) => ({ ...file, url: new URL(file.url, origin).toString() }));
    return CHECKLIST_DATATYPES.includes(datatype) ? { datatype, meshes: absolute } : { datatype, files: absolute };
}

/**
 * Embeds brainlife's NiiVue viewer (brainlife.io/ui/niivue, repo brainlife/ui-wmc-niivue-visualizer).
 * The viewer runs on another origin, so it cannot read window.config here: it posts
 * `niivue-ready` to its parent and waits for a `niivue-config` message.
 */
export default function NiiVueTractViewer({ datatype, files }: NiiVueTractViewerProps) {
    const frameRef = useRef<HTMLIFrameElement>(null);
    const config = useMemo(() => buildNiiVueTractConfig(datatype, files, window.location.origin), [datatype, files]);

    useEffect(() => {
        const viewerOrigin = new URL(NIIVUE_UI_URL).origin;
        const onMessage = (event: MessageEvent) => {
            const frameWindow = frameRef.current?.contentWindow;
            if (!frameWindow || event.source !== frameWindow) return;
            if (event.origin !== viewerOrigin) return;
            if ((event.data as { type?: string } | null)?.type !== 'niivue-ready') return;
            frameWindow.postMessage({ type: 'niivue-config', config }, viewerOrigin);
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [config]);

    return (
        <Box
            component="iframe"
            ref={frameRef}
            // A new config needs a fresh viewer: the viewer reads its config once, at start.
            key={JSON.stringify(config)}
            src={NIIVUE_UI_URL}
            title="NiiVue tract viewer"
            allow="fullscreen"
            sx={{ display: 'block', width: '100%', height: '100%', minHeight: 500, border: 0, background: '#fff' }}
        />
    );
}
