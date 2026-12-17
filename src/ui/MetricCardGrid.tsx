import { Box, ButtonBase, Skeleton, Typography } from '@mui/material';

export type MetricCard = {
    id: string;
    title: string;
    description: string;
    ariaLabel: string;
    valueText: string;
    captionText: string;
    captionTitle?: string;
    active: boolean;
};

export default function MetricCardGrid({
    cards,
    loading,
    ariaLabel,
    valueNote,
    onSelect,
}: {
    cards: MetricCard[];
    loading: boolean;
    ariaLabel: string;
    valueNote: string;
    onSelect: (id: string) => void;
}) {
    return (
        <Box
            component="section"
            aria-label={ariaLabel}
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'repeat(2,minmax(0,1fr))', md: 'repeat(4,minmax(0,1fr))' },
                gap: 1,
                mb: 2,
            }}
        >
            {cards.map((card) => (
                <ButtonBase
                    key={card.id}
                    onClick={() => onSelect(card.id)}
                    aria-label={card.ariaLabel}
                    aria-pressed={card.active}
                    sx={{
                        display: 'block',
                        textAlign: 'left',
                        minWidth: 0,
                        p: 1.5,
                        backgroundColor: card.active ? 'surfaceMutedHover' : 'surfaceMuted',
                        borderRadius: 2,
                        border: card.active ? '1px solid' : 'none',
                        borderColor: card.active ? 'primary.main' : 'transparent',
                        '&.Mui-focusVisible': {
                            outline: '2px solid var(--mui-palette-primary-main)',
                            outlineOffset: 2,
                        },
                        '&:hover': { bgcolor: 'action.hover' },
                    }}
                >
                    <Typography fontSize=".82rem" fontWeight={650}>
                        {card.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ minHeight: 35 }}>
                        {card.description}
                    </Typography>
                    {loading ? (
                        <Skeleton width={75} height={28} />
                    ) : (
                        <Typography fontSize="1.2rem" fontWeight={650} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                            {card.valueText}{' '}
                            <Box component="span" sx={{ fontSize: '.68rem', color: 'text.secondary', fontWeight: 400 }}>
                                {valueNote}
                            </Box>
                        </Typography>
                    )}
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        noWrap
                        title={card.captionTitle}
                    >
                        {card.captionText}
                    </Typography>
                </ButtonBase>
            ))}
        </Box>
    );
}
