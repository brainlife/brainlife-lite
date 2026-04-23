import { Box } from '@mui/material';
import { IPanel } from '../contexts/AssistantContext.types';
import Panel from './Panel';

interface PanelAreaProps {
    panels: IPanel[];
    onClosePanel: (id: string) => void;
}

function PanelArea({ panels, onClosePanel }: PanelAreaProps) {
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
                <Panel key={panel.id} panel={panel} onClose={onClosePanel} />
            ))}
        </Box>
    );
}

export default PanelArea;
