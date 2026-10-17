import { Button, Paper } from '@mui/material';
import { ReactNode } from 'react';

function Tabs<T extends string | number>({
    tabs,
    value,
    onChange,
    variant = 'default',
}: {
    tabs: readonly { label: ReactNode; value: T }[];
    value: T;
    onChange: (value: T) => void;
    variant?: 'default' | 'dense';
}) {
    const isDense = variant === 'dense';

    return (
        <Paper
            elevation={0}
            sx={{
                display: 'flex',
                flexWrap: 'wrap',
                width: '100%',
                borderRadius: isDense ? 2 : 4,
                p: isDense ? 0.75 : 1,
                gap: isDense ? 0.5 : 1,
            }}
        >
            {tabs.map((tab) => {
                const isSelected = tab.value === value;
                return (
                    <Button
                        key={tab.value}
                        size={isDense ? 'small' : 'medium'}
                        onClick={() => onChange(tab.value)}
                        sx={{
                            ':hover': { bgcolor: 'surfaceMuted' },
                            textTransform: 'none',
                            borderRadius: isDense ? 1 : 2,
                            ...(isDense ? { px: 1.25, py: 0.25 } : {}),
                            fontSize: isDense ? '0.7rem' : '0.8rem',
                            color: isSelected ? 'primary.main' : 'text.secondary',
                            bgcolor: isSelected ? 'surfaceMutedHover' : 'transparent',
                        }}
                    >
                        {tab.label}
                    </Button>
                );
            })}
        </Paper>
    );
}

export default Tabs;
