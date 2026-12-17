import { Box, Tooltip, Typography } from '@mui/material';

export type HistogramMarker = { id: string; title: string; inspectLabel: string; position: number; color: string };

export default function ScoreHistogram({
    bins,
    maxCount,
    caption,
    ariaLabel,
    footnote,
    getBinTitle,
    markers,
    onMarkerClick,
}: {
    bins: { label: string; count: number }[];
    maxCount: number;
    caption: string;
    ariaLabel: string;
    footnote: string;
    getBinTitle: (bin: { label: string; count: number }) => string;
    markers: HistogramMarker[];
    onMarkerClick: (id: string) => void;
}) {
    return (
        <Box sx={{ mt: 2 }}>
            <Typography variant="caption" color="text.secondary">
                {caption}
            </Typography>
            <Box
                role="img"
                aria-label={ariaLabel}
                sx={{
                    height: 180,
                    display: 'grid',
                    gridTemplateColumns: `repeat(${bins.length},minmax(0,1fr))`,
                    gap: 0.5,
                    mt: 1,
                }}
            >
                {bins.map((bin, index) => (
                    <Tooltip key={bin.label} title={getBinTitle(bin)}>
                        <Box sx={{ minWidth: 0, display: 'flex', justifyContent: 'flex-end', flexDirection: 'column' }}>
                            <Typography fontSize=".68rem" textAlign="center" color="text.secondary">
                                {bin.count || ''}
                            </Typography>
                            <Box
                                sx={{
                                    bgcolor: 'text.disabled',
                                    height: `${(bin.count / maxCount) * 85}%`,
                                    minHeight: bin.count ? 3 : 0,
                                    borderRadius: '2px 2px 0 0',
                                }}
                            />
                            <Typography sx={{ fontSize: '.62rem', textAlign: 'center', mt: 0.5 }}>
                                {(index / bins.length).toFixed(1)}
                            </Typography>
                        </Box>
                    </Tooltip>
                ))}
            </Box>
            <Box
                sx={{
                    height: markers.length ? 28 : 8,
                    position: 'relative',
                    mt: 1,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                }}
            >
                {markers.map((marker) => (
                    <Tooltip key={marker.id} title={marker.title}>
                        <Box
                            component="button"
                            type="button"
                            aria-label={marker.inspectLabel}
                            onClick={() => onMarkerClick(marker.id)}
                            sx={{
                                position: 'absolute',
                                left: `clamp(7px, ${marker.position * 100}%, calc(100% - 7px))`,
                                top: -5,
                                transform: 'translateX(-50%)',
                                width: 11,
                                height: 11,
                                borderRadius: '50%',
                                border: '2px solid white',
                                bgcolor: marker.color,
                                cursor: 'pointer',
                            }}
                        />
                    </Tooltip>
                ))}
            </Box>
            <Typography variant="caption" color="text.secondary">
                {footnote}
            </Typography>
        </Box>
    );
}
