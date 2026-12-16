import { Box, Tooltip } from '@mui/material';
import type { Share } from './OrganizationOverview.helpers';

/** A thin bar split into colored parts; an empty track when there is nothing to show. */
function ShareBar({ parts, height = 6 }: { parts: Share[]; height?: number }) {
    return (
        <Box sx={{ display: 'flex', gap: '2px', height, borderRadius: 1, overflow: 'hidden', bgcolor: 'action.hover' }}>
            {parts.map((part) => (
                <Tooltip key={part.label} title={`${part.label} · ${Math.round(part.share * 100)}%`}>
                    <Box sx={{ flexGrow: part.share, minWidth: 3, bgcolor: part.color }} />
                </Tooltip>
            ))}
        </Box>
    );
}

export default ShareBar;
