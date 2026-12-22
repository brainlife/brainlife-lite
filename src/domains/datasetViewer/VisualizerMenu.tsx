import { Box, CircularProgress, Menu, MenuItem, Typography } from '@mui/material';
import { Image as ImageIcon, Monitor, Server } from 'lucide-react';
import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import { ReactNode } from 'react';

function VisualizerOptionIcon({ option }: { option: IDatatypeVisualizerOption }) {
    if (option.avatar) return <img style={{ width: '70px', marginRight: '1rem' }} src={option.avatar} />;
    if (option.ui === 'tiff') {
        return (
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
        );
    }
    return <Box sx={{ width: '70px', mr: '1rem', flexShrink: 0 }} />;
}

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
    // MUI's Menu focuses and tabs through its direct children, so the items cannot sit in a child component.
    let menuItems: ReactNode;
    if (isLoading) {
        menuItems = (
            <MenuItem disabled>
                <CircularProgress size={16} sx={{ mr: 1 }} />
                Loading visualizers
            </MenuItem>
        );
    } else if (options.length === 0) {
        menuItems = <MenuItem disabled>No visualizers</MenuItem>;
    } else {
        menuItems = options.map((option) => (
            <MenuItem
                key={option.ui}
                onClick={() => onOptionSelect(option)}
                sx={{ whiteSpace: 'wrap', width: '300px', padding: '0.8rem 0.6rem' }}
            >
                <VisualizerOptionIcon option={option} />
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', display: 'flex', alignItems: 'center' }}>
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
        ));
    }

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
            {menuItems}
        </Menu>
    );
}
