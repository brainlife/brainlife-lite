import { Typography } from '@mui/material';
import { ReactNode } from 'react';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function CodeBlock({ children, color = 'text.primary' }: { children: ReactNode; color?: string }) {
    return (
        <Typography
            component="pre"
            variant="caption"
            fontFamily="monospace"
            color={color}
            sx={{
                ...sleekScrollbarSx,
                m: 0,
                p: 1,
                borderRadius: 1,
                bgcolor: 'surfaceMuted',
                overflow: 'auto',
                maxHeight: 320,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
            }}
        >
            {children}
        </Typography>
    );
}

export default CodeBlock;
