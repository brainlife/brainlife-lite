import { Stack } from '@mui/material';
import { IPanel } from '@/domains/assistant/Assistant.model';
import Panel from './Panel';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

interface PanelAreaProps {
    panels: IPanel[];
    onClosePanel: (id: string) => void;
    focusedPanel: { id: string; nonce: number } | null;
}

function PanelArea({ panels, onClosePanel, focusedPanel }: PanelAreaProps) {
    return (
        <Stack sx={{ ...sleekScrollbarSx, height: '100%', overflow: 'auto' }}>
            {panels.map((panel) => (
                <Panel key={panel.id} panel={panel} onClose={onClosePanel} focusedPanel={focusedPanel} />
            ))}
        </Stack>
    );
}

export default PanelArea;
