import { Box, Button, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';
import { PLOT_LEFT } from './DotBoxPlot.helpers';

export type PinnableColumn = {
    id: string;
    name: string;
    caption: string;
    inspectLabel: string;
    pinned: boolean;
    limitReached: boolean;
};

export default function PinnableColumnLabels({
    columns,
    limitReachedTooltip,
    unpinTooltip,
    pinTooltip,
    getPinAriaLabel,
    onInspect,
    onPinToggle,
}: {
    columns: PinnableColumn[];
    limitReachedTooltip: string;
    unpinTooltip: string;
    pinTooltip: string;
    getPinAriaLabel: (name: string, pinned: boolean) => string;
    onInspect: (id: string) => void;
    onPinToggle: (id: string) => void;
}) {
    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: `repeat(${Math.max(columns.length, 1)}, minmax(0, 1fr))`,
                pl: `${PLOT_LEFT}px`,
                pr: '12px',
                mt: -4,
                position: 'relative',
                mb: 1,
            }}
        >
            {columns.map(({ id, name, caption, inspectLabel, pinned, limitReached }) => {
                const pinToggleTooltip = pinned ? unpinTooltip : pinTooltip;
                return (
                    <Stack key={id} alignItems="center" minWidth={0} px={0.25}>
                        <Button
                            size="small"
                            onClick={() => onInspect(id)}
                            aria-label={inspectLabel}
                            sx={{
                                minWidth: 0,
                                maxWidth: '100%',
                                fontSize: '.7rem',
                                lineHeight: 1.4,
                                textTransform: 'none',
                                overflowWrap: 'anywhere',
                            }}
                        >
                            {name}
                        </Button>
                        <Typography variant="caption" color="text.secondary">
                            {caption}
                        </Typography>
                        <Tooltip title={limitReached ? limitReachedTooltip : pinToggleTooltip}>
                            <span>
                                <IconButton
                                    size="small"
                                    aria-label={getPinAriaLabel(name, pinned)}
                                    aria-pressed={pinned}
                                    disabled={limitReached}
                                    onClick={() => onPinToggle(id)}
                                    color={pinned ? 'primary' : 'default'}
                                >
                                    {pinned ? (
                                        <PushPinIcon fontSize="small" />
                                    ) : (
                                        <PushPinOutlinedIcon fontSize="small" />
                                    )}
                                </IconButton>
                            </span>
                        </Tooltip>
                    </Stack>
                );
            })}
        </Box>
    );
}
