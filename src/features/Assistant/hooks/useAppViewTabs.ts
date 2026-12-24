import { useState } from 'react';
import { IPanel } from '@/domains/assistant/Assistant.model';
import { APP_PANEL_ID } from '@/domains/assistant/useAssistant.consts';

/** Which tab the app area shows: the app, or another panel opened beside it. */
function useAppViewTabs(panels: IPanel[], focusedPanel: { id: string; nonce: number } | null) {
    const [selectedId, setSelectedId] = useState(focusedPanel ? focusedPanel.id : APP_PANEL_ID);
    const appUrl = (panels.find((panel) => panel.id === APP_PANEL_ID)?.content as { url?: string } | undefined)?.url;

    // the tab follows changes to the props, adjusted during render rather than in effects
    const [prevPanels, setPrevPanels] = useState(panels);
    const [prevAppUrl, setPrevAppUrl] = useState(appUrl);
    const [prevFocusedPanel, setPrevFocusedPanel] = useState(focusedPanel);

    // a panel the agent opens while the app is showing comes to the front
    if (panels !== prevPanels) {
        const seenPanelIds = new Set(prevPanels.map((panel) => panel.id));
        const addedPanel = panels.find((panel) => !seenPanelIds.has(panel.id));
        setPrevPanels(panels);
        if (addedPanel) setSelectedId(addedPanel.id);
    }

    // and so does the app when the agent moves it
    if (appUrl !== prevAppUrl) {
        setPrevAppUrl(appUrl);
        setSelectedId(APP_PANEL_ID);
    }

    // and so does a panel the user asks to see
    if (focusedPanel !== prevFocusedPanel) {
        setPrevFocusedPanel(focusedPanel);
        if (focusedPanel) setSelectedId(focusedPanel.id);
    }

    const selectedPanelId = panels.some((panel) => panel.id === selectedId) ? selectedId : APP_PANEL_ID;
    return { selectedPanelId, handleTabChange: setSelectedId };
}

export default useAppViewTabs;
