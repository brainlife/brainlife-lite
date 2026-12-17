import { Box, Typography } from '@mui/material';
import { ReactNode } from 'react';

function PublicationListItemSideCell({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignContent: 'center',
                alignItems: 'center',
                alignSelf: 'stretch',
                gap: 0.4,
                pb: 0.5,
                pl: { xs: 6.5, md: 1 },
                pr: { md: 1 },
                width: { xs: '100%', md: 150, lg: 180 },
                flexShrink: 0,
                overflow: 'hidden',
            }}
        >
            {label && (
                <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{
                        display: { xs: 'inline', md: 'none' },
                        typography: 'caption',
                        textTransform: 'uppercase',
                        minWidth: 64,
                    }}
                >
                    {label}
                </Typography>
            )}
            {children}
        </Box>
    );
}

export default PublicationListItemSideCell;
