import { Box, CircularProgress, Menu, MenuItem, Typography } from '@mui/material';
import { Image as ImageIcon, Monitor, Server } from 'lucide-react';
import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';

export default function VisualizerMenu({
    anchorEl,
    hideTrigger,
    isLoading,
    options,
    onClose,
    onOptionSelect,
}: {
    anchorEl: HTMLElement | null;
    hideTrigger: boolean;
    isLoading: boolean;
    options: IDatatypeVisualizerOption[];
    onClose: () => void;
    onOptionSelect: (option: IDatatypeVisualizerOption) => void;
}) {
    return (
        <Menu
            open={Boolean(anchorEl)}
            onClose={onClose}
            anchorEl={anchorEl}
            anchorOrigin={
                hideTrigger ? { vertical: 'top', horizontal: 'left' } : { horizontal: 'right', vertical: 'bottom' }
            }
            transformOrigin={
                hideTrigger ? { vertical: 'top', horizontal: 'right' } : { horizontal: 'right', vertical: 'top' }
            }
            sx={{ maxHeight: '450px' }}
        >
            {isLoading ? (
                <MenuItem disabled>
                    <CircularProgress size={16} sx={{ mr: 1 }} />
                    Loading visualizers
                </MenuItem>
            ) : options.length === 0 ? (
                <MenuItem disabled>No visualizers</MenuItem>
            ) : (
                options.map((option) => (
                    <MenuItem
                        key={option.ui}
                        onClick={() => onOptionSelect(option)}
                        sx={{ whiteSpace: 'wrap', width: '300px', padding: '0.8rem 0.6rem' }}
                    >
                        {option.avatar ? (
                            <img style={{ width: '70px', marginRight: '1rem' }} src={option.avatar} />
                        ) : option.ui === 'tiff' ? (
                            <Box
                                aria-hidden="true"
                                sx={{
                                    width: 70,
                                    mr: '1rem',
                                    flexShrink: 0,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 0.25,
                                    color: 'primary.main',
                                }}
                            >
                                <ImageIcon size={32} strokeWidth={1.75} />
                                <Typography component="span" sx={{ fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>
                                    TIFF
                                </Typography>
                            </Box>
                        ) : (
                            <Box sx={{ width: '70px', mr: '1rem', flexShrink: 0 }} />
                        )}
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}
                            >
                                {option.docker ? (
                                    <Server style={{ marginRight: '6px' }} size={16} />
                                ) : (
                                    <Monitor style={{ marginRight: '6px' }} size={16} />
                                )}
                                {option.name}
                            </Typography>
                            <Typography variant="body2" sx={{ fontSize: '12px' }} color="gray">
                                {option.desc}
                            </Typography>
                        </Box>
                    </MenuItem>
                ))
            )}
        </Menu>
    );
}
