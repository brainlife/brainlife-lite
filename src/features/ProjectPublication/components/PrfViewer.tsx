import { useLayoutEffect, useState } from 'react';

interface PrfViewerProps {
    dataBaseUrl: string;
}

interface LegacyViewerWindow extends Window {
    config?: {
        urlbase: string;
    };
}

export default function PrfViewer({ dataBaseUrl }: PrfViewerProps) {
    const [ready, setReady] = useState(false);

    useLayoutEffect(() => {
        const legacyWindow = window as LegacyViewerWindow;
        const previousConfig = legacyWindow.config;
        const viewerConfig = { urlbase: dataBaseUrl.replace(/\/$/, '') };
        legacyWindow.config = viewerConfig;
        setReady(true);

        return () => {
            if (legacyWindow.config !== viewerConfig) return;
            legacyWindow.config = previousConfig;
        };
    }, [dataBaseUrl]);

    if (!ready) return null;

    return <iframe className="publication-prf-viewer" src="/ui/prfview/" title="pRF viewer" allowFullScreen />;
}
