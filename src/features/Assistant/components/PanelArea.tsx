import { Stack } from '@mui/material';
import { IPanel } from '@/domains/assistant/Assistant.model';
import Panel from './Panel';

interface PanelAreaProps {
    panels: IPanel[];
    onClosePanel: (id: string) => void;
    focusedPanel: { id: string; nonce: number } | null;
}

function PanelArea({ panels, onClosePanel, focusedPanel }: PanelAreaProps) {
    return (
        <Stack className="sleek-scrollbar" sx={{ height: '100%', overflow: 'auto' }}>
            {panels.map((panel) => (
                <Panel key={panel.id} panel={panel} onClose={onClosePanel} focusedPanel={focusedPanel} />
            ))}
        </Stack>
    );
}

export default PanelArea;
