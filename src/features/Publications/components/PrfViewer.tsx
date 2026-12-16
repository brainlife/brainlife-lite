import { Box } from '@mui/material';
import { useLayoutEffect, useState } from 'react';

interface PrfViewerProps {
    dataBaseUrl: string;
}

interface LegacyViewerWindow extends Window {
    config?: {
        urlbase: string;
    };
}

const LEGACY_UI_URL = (import.meta.env.VITE_LEGACY_UI_URL || 'https://brainlife.io').replace(/\/$/, '');
const LEGACY_PRF_VIEWER_URL = `${LEGACY_UI_URL}/ui/prfview/`;
const LEGACY_PRF_VIEWER_DOCUMENT = `<!doctype html>
<html>
<head>
    <title>pRF Viewer</title>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1.0">
    <base href="${LEGACY_PRF_VIEWER_URL}">
    <link href="https://fonts.googleapis.com/css?family=Roboto" rel="stylesheet">
    <link href="https://fonts.googleapis.com/css?family=Open+Sans" rel="stylesheet">
    <link href="node_modules/dat.gui/build/dat.gui.css" rel="stylesheet">
    <link href="style.css" rel="stylesheet">
</head>
<body>
    <script src="node_modules/vue/dist/vue.min.js"></script>
    <script src="node_modules/three/build/three.min.js"></script>
    <script src="node_modules/three/examples/js/loaders/VTKLoader.js"></script>
    <script src="node_modules/panning-orbit-controls/dist/panning-orbit-controls.js"></script>
    <script src="node_modules/dat.gui/build/dat.gui.min.js"></script>
    <script src="node_modules/nifti-reader-js/release/current/nifti-reader-min.js"></script>
    <script src="node_modules/gifti-reader-js/release/current/gifti-reader-min.js"></script>
    <script src="node_modules/matrix-inverse/matrix-inverse.js"></script>
    <script src="main.js" defer></script>
    <div id="app"></div>
</body>
</html>`;

export default function PrfViewer({ dataBaseUrl }: PrfViewerProps) {
    const [ready, setReady] = useState(false);

    useLayoutEffect(() => {
        const legacyWindow = window as LegacyViewerWindow;
        const previousConfig = legacyWindow.config;
        const viewerConfig = {
            urlbase: new URL(dataBaseUrl.replace(/\/$/, ''), window.location.origin).toString().replace(/\/$/, ''),
        };
        legacyWindow.config = viewerConfig;
        setReady(true);

        return () => {
            if (legacyWindow.config !== viewerConfig) return;
            legacyWindow.config = previousConfig;
        };
    }, [dataBaseUrl]);

    if (!ready) return null;

    return (
        <Box
            component="iframe"
            sx={{ display: 'block', width: '100%', height: '100%', minHeight: 500, border: 0, background: '#000' }}
            srcDoc={LEGACY_PRF_VIEWER_DOCUMENT}
            title="pRF viewer"
            allowFullScreen
        />
    );
}
