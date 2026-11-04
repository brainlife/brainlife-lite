import { Box, Button, Paper } from '@mui/material';
import { ReactNode } from 'react';
import '@/features/Hub/components/Card.styles.css';

function Tabs<T extends string | number>({
    tabs,
    value,
    onChange,
    variant = 'default',
    scrollable = false,
}: {
    tabs: readonly { id?: string; label: ReactNode; value: T; actions?: ReactNode }[];
    value: T;
    onChange: (value: T) => void;
    variant?: 'default' | 'dense';
    scrollable?: boolean;
}) {
    const isDense = variant === 'dense';

    return (
        <Paper
            elevation={0}
            className={scrollable ? 'sleek-scrollbar' : undefined}
            sx={{
                display: 'flex',
                flexWrap: scrollable ? 'nowrap' : 'wrap',
                width: '100%',
                maxWidth: scrollable ? '100%' : undefined,
                minWidth: scrollable ? 0 : undefined,
                overflowX: scrollable ? 'auto' : undefined,
                borderRadius: isDense ? 2 : 4,
                p: isDense ? 0.75 : 1,
                gap: isDense ? 0.5 : 1,
            }}
        >
            {tabs.map((tab) => {
                const isSelected = tab.value === value;
                return (
                    <Box
                        key={tab.value}
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            flexShrink: scrollable ? 0 : undefined,
                            borderRadius: isDense ? 1 : 2,
                            color: isSelected ? 'primary.main' : 'text.secondary',
                            bgcolor: isSelected ? 'surfaceMutedHover' : 'transparent',
                            '&:hover': { bgcolor: isSelected ? 'surfaceMutedHover' : 'surfaceMuted' },
                        }}
                    >
                        <Button
                            id={tab.id}
                            size={isDense ? 'small' : 'medium'}
                            onClick={() => onChange(tab.value)}
                            sx={{
                                textTransform: 'none',
                                borderRadius: isDense ? 1 : 2,
                                ...(isDense ? { px: 1.25, py: 0.25 } : {}),
                                fontSize: isDense ? '0.7rem' : '0.8rem',
                                color: 'inherit',
                                bgcolor: 'transparent',
                                '&:hover': { bgcolor: 'transparent' },
                                minWidth: 0,
                                whiteSpace: scrollable ? 'nowrap' : undefined,
                                ...(tab.actions ? { pr: 0.5 } : {}),
                            }}
                        >
                            {tab.label}
                        </Button>
                        {tab.actions}
                    </Box>
                );
            })}
        </Paper>
    );
}

export default Tabs;
