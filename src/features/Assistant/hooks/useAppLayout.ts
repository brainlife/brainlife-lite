import { useMediaQuery } from '@mui/material';
import { useEffect, useState } from 'react';
import { IPanel } from '@/domains/assistant/Assistant.model';

export type TNarrowPane = 'chat' | 'app';

/** Page layout while a dedicated app is open: side by side, or one at a time on a narrow screen. */
function useAppLayout(panels: IPanel[]) {
    const appPanel = panels.find((panel) => panel.type === 'APP');
    const isNarrowScreen = useMediaQuery('(max-width: 900px)');
    const [narrowPane, setNarrowPane] = useState<TNarrowPane>('app');
    const appUrl = (appPanel?.content as { url?: string } | undefined)?.url;

    // a newly opened or moved app comes to the front on a narrow screen
    useEffect(() => {
        if (appUrl) setNarrowPane('app');
    }, [appUrl]);

    const isNarrow = isNarrowScreen && !!appPanel;
    return {
        appPanel,
        isNarrow,
        narrowPane,
        setNarrowPane,
        showChat: !isNarrow || narrowPane === 'chat',
        showPanels: !isNarrow || narrowPane === 'app',
    };
}

export default useAppLayout;
