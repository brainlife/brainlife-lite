import { Box, IconButton, Stack, Tooltip } from '@mui/material';
import { X } from 'lucide-react';
import { IPanel } from '@/domains/assistant/Assistant.model';
import { APP_PANEL_ID } from '@/domains/assistant/useAssistant.consts';
import Tabs from '@/ui/Tabs';
import { PanelContent } from './Panel';
import useAppViewTabs from '../hooks/useAppViewTabs';

const CHAT_TAB = 'chat';

interface AppViewProps {
    panels: IPanel[];
    onClosePanel: (id: string) => void;
    focusedPanel: { id: string; nonce: number } | null;
    /** On a narrow screen, a first tab that switches back to the chat */
    onShowChat?: () => void;
}

/** A dedicated app filling the panel area, with any other panels as tabs after it. */
function AppView({ panels, onClosePanel, focusedPanel, onShowChat }: AppViewProps) {
    const { selectedPanelId, handleTabChange } = useAppViewTabs(panels, focusedPanel);
    const appPanel = panels.find((panel) => panel.id === APP_PANEL_ID);
    const otherPanels = panels.filter((panel) => panel.id !== APP_PANEL_ID);
    const selectedPanel = otherPanels.find((panel) => panel.id === selectedPanelId);
    const appUrl = (appPanel?.content as { url?: string } | undefined)?.url;
    const selectedTitle = (selectedPanel ?? appPanel)?.title || selectedPanel?.type || 'app';

    const tabs = [
        ...(onShowChat ? [{ value: CHAT_TAB, label: 'Chat' }] : []),
        ...[...(appPanel ? [appPanel] : []), ...otherPanels].map((panel) => ({
            value: panel.id,
            label: panel.title || panel.type,
        })),
    ];

    return (
        <Stack sx={{ height: '100%' }}>
            <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                useFlexGap
                sx={{ px: 1, py: 0.5, flexShrink: 0, borderBottom: '1px solid', borderColor: 'divider' }}
            >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Tabs
                        variant="dense"
                        scrollable
                        tabs={tabs}
                        value={selectedPanelId}
                        onChange={(value) => (value === CHAT_TAB ? onShowChat?.() : handleTabChange(value))}
                    />
                </Box>
                <Tooltip title={`Close ${selectedTitle}`}>
                    <IconButton
                        size="small"
                        aria-label={`Close ${selectedTitle}`}
                        onClick={() => onClosePanel(selectedPanel?.id ?? APP_PANEL_ID)}
                    >
                        <X size={16} />
                    </IconButton>
                </Tooltip>
            </Stack>
            <Box sx={{ position: 'relative', flex: 1, minHeight: 0 }}>
                {/* kept mounted while another tab shows, so the app keeps its state */}
                {appUrl && (
                    <Box
                        component="iframe"
                        src={appUrl}
                        title={appPanel?.title || 'App'}
                        allow="accelerometer; gyroscope; magnetometer"
                        sx={{
                            display: selectedPanel ? 'none' : 'block',
                            width: '100%',
                            height: '100%',
                            border: 0,
                        }}
                    />
                )}
                {selectedPanel && (
                    <Box sx={{ position: 'absolute', inset: 0, overflow: 'auto' }}>
                        <PanelContent panel={selectedPanel} />
                    </Box>
                )}
            </Box>
        </Stack>
    );
}

export default AppView;
