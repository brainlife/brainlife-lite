import { Box } from '@mui/material';
import { ChevronDown } from 'lucide-react';

function ExpandChevron({ expanded, size = 14 }: { expanded: boolean; size?: number }) {
    return (
        <Box
            component="span"
            sx={{
                display: 'inline-flex',
                color: 'text.secondary',
                transition: 'transform 200ms ease',
                transform: expanded ? 'none' : 'rotate(-90deg)',
            }}
        >
            <ChevronDown size={size} />
        </Box>
    );
}

export default ExpandChevron;
