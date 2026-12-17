import { Menu, MenuItem, Typography } from '@mui/material';
import { OmeZarrDisplaySettings } from '@/lib/omeZarrMetadata.utils';
import { DatasetViewerFrameState } from './useDatasetViewerFrames';

export default function OmeZarrDisplayMenu({
    anchorEl,
    frame,
    onClose,
    onDisplayChange,
    onContrastReset,
}: {
    anchorEl: HTMLElement | null;
    frame: DatasetViewerFrameState | undefined;
    onClose: () => void;
    onDisplayChange: (update: Partial<OmeZarrDisplaySettings>) => void;
    onContrastReset: () => void;
}) {
    return (
        <Menu
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={onClose}
            slotProps={{ paper: { sx: { width: 260, maxHeight: 420 } } }}
        >
            <Typography variant="overline" color="text.secondary" sx={{ px: 2 }}>
                View
            </Typography>
            <MenuItem
                selected={frame?.omeZarr?.display.mode === 'single'}
                onClick={() => onDisplayChange({ mode: 'single' })}
            >
                Single channel
            </MenuItem>
            <MenuItem
                disabled={(frame?.omeZarr?.metadata.channelCount || 0) < 2}
                selected={frame?.omeZarr?.display.mode === 'composite'}
                onClick={() => onDisplayChange({ mode: 'composite' })}
            >
                Composite
            </MenuItem>
            {frame?.omeZarr?.display.mode === 'single' ? (
                <>
                    <Typography variant="overline" color="text.secondary" sx={{ px: 2, pt: 1, display: 'block' }}>
                        Channel
                    </Typography>
                    {frame.omeZarr.metadata.channels.map((channel) => (
                        <MenuItem
                            key={channel.index}
                            selected={frame.omeZarr?.display.channelIndex === channel.index}
                            onClick={() => onDisplayChange({ channelIndex: channel.index })}
                        >
                            {channel.label}
                        </MenuItem>
                    ))}
                </>
            ) : null}
            {frame?.omeZarr?.metadata.channels.some((channel) => !!channel.window) ? (
                <MenuItem
                    selected={frame.omeZarr.display.useRecommendedContrast}
                    onClick={() =>
                        onDisplayChange({
                            useRecommendedContrast: !frame.omeZarr?.display.useRecommendedContrast,
                        })
                    }
                >
                    Use recommended contrast
                </MenuItem>
            ) : null}
            <MenuItem onClick={onContrastReset}>Reset contrast</MenuItem>
        </Menu>
    );
}
