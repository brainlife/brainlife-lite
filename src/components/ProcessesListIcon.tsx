import { Box } from '@mui/material';
import { List, Play } from 'lucide-react';

/** A list icon with a small play badge, used where the UI links to a list of processes. */
function ProcessesListIcon({ size = 14 }: { size?: number }) {
    return (
        <Box component="span" sx={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
            <List size={size} />
            <Play
                size={Math.round(size * 0.55)}
                fill="currentColor"
                style={{ position: 'absolute', right: -Math.round(size * 0.2), bottom: -Math.round(size * 0.2) }}
            />
        </Box>
    );
}

export default ProcessesListIcon;
