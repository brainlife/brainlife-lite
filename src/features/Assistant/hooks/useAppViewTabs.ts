import { useEffect, useRef, useState } from 'react';
import { IPanel } from '@/domains/assistant/Assistant.model';
import { APP_PANEL_ID } from '@/domains/assistant/useAssistant.consts';

/** Which tab the app area shows: the app, or another panel opened beside it. */
function useAppViewTabs(panels: IPanel[], focusedPanel: { id: string; nonce: number } | null) {
    const [selectedId, setSelectedId] = useState(APP_PANEL_ID);
    const seenPanelIds = useRef(new Set(panels.map((panel) => panel.id)));
    const appUrl = (panels.find((panel) => panel.id === APP_PANEL_ID)?.content as { url?: string } | undefined)?.url;

    // a panel the agent opens while the app is showing comes to the front
    useEffect(() => {
        const addedPanel = panels.find((panel) => !seenPanelIds.current.has(panel.id));
        seenPanelIds.current = new Set(panels.map((panel) => panel.id));
        if (addedPanel) setSelectedId(addedPanel.id);
    }, [panels]);

    // and so does the app when the agent moves it
    useEffect(() => {
        setSelectedId(APP_PANEL_ID);
    }, [appUrl]);

    useEffect(() => {
        if (focusedPanel) setSelectedId(focusedPanel.id);
    }, [focusedPanel]);

    const selectedPanelId = panels.some((panel) => panel.id === selectedId) ? selectedId : APP_PANEL_ID;
    return { selectedPanelId, handleTabChange: setSelectedId };
}

export default useAppViewTabs;
