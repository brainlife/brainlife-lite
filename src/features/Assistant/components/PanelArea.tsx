import { Box } from '@mui/material';
import { IPanel } from '../contexts/AssistantContext.types';
import Panel from './Panel';

interface PanelAreaProps {
    panels: IPanel[];
    onClosePanel: (id: string) => void;
    focusedPanel: { id: string; nonce: number } | null;
}

function PanelArea({ panels, onClosePanel, focusedPanel }: PanelAreaProps) {
    return (
        <Box
            sx={{
                height: '100%',
                overflow: 'auto',
                p: 2,
                display: 'flex',
                flexDirection: 'column',
            }}
            className="sleek-scrollbar"
        >
            {panels.map((panel) => (
                <Panel key={panel.id} panel={panel} onClose={onClosePanel} focusedPanel={focusedPanel} />
            ))}
        </Box>
    );
}

export default PanelArea;
