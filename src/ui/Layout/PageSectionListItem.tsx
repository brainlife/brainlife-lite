import { Box, type SxProps, type Theme } from '@mui/material';
import { ReactNode } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { toSxArray } from '@/ui/sx.helpers';

const itemSx = {
    p: 2,
    minWidth: 0,
    boxSizing: 'border-box',
} as const;

const linkSx = {
    display: 'block',
    textDecoration: 'none',
    color: 'inherit',
    '&:hover': { bgcolor: 'surfaceMuted' },
} as const;

function PageSectionListItem({ children, to, sx }: { children: ReactNode; to?: string; sx?: SxProps<Theme> }) {
    const sxItems = toSxArray(sx);

    if (to) {
        return (
            <Box component={RouterLink} to={to} sx={[itemSx, linkSx, ...sxItems]}>
                {children}
            </Box>
        );
    }

    return <Box sx={[itemSx, ...sxItems]}>{children}</Box>;
}

export default PageSectionListItem;
