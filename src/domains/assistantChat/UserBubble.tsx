import { Box, Stack } from '@mui/material';
import { ReactNode } from 'react';

function UserBubble({ children }: { children: ReactNode }) {
    return (
        <Stack direction="row" justifyContent="flex-end">
            <Box
                sx={[
                    {
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                        border: 1,
                        borderColor: 'divider',
                        px: 2.25,
                        py: 1.25,
                        borderRadius: '20px',
                        maxWidth: '60%',
                    },
                    (theme) => theme.applyStyles('dark', { bgcolor: 'surfaceMutedHover' }),
                ]}
            >
                {children}
            </Box>
        </Stack>
    );
}

export default UserBubble;
