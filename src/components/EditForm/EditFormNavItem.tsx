import { Box, ListItemButton, Typography } from '@mui/material';
import { ReactNode } from 'react';

export const editFormNavItemSx = {
    py: 2.5,
    px: 2,
    borderRadius: 1,
    '&.Mui-selected': {
        bgcolor: 'action.selected',
        color: 'primary.main',
        fontWeight: 700,
        '&:hover': { bgcolor: 'action.selected' },
    },
};

function EditFormNavItem({
    label,
    icon,
    isActive,
    onClick,
    indent = false,
}: {
    label: string;
    icon?: ReactNode;
    isActive: boolean;
    onClick: () => void;
    indent?: boolean;
}) {
    return (
        <ListItemButton
            selected={isActive}
            onClick={onClick}
            sx={{
                ...editFormNavItemSx,
                ...(indent && { px: 4 }),
                color: isActive ? 'primary.main' : 'text.secondary',
                fontWeight: isActive ? 700 : 400,
                bgcolor: isActive ? 'action.selected' : 'transparent',
                '&:hover': {
                    bgcolor: isActive ? 'action.selected' : 'action.hover',
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
                {icon && (
                    <Box
                        component="span"
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            flexShrink: 0,
                            color: 'inherit',
                            opacity: isActive ? 1 : 0.85,
                        }}
                    >
                        {icon}
                    </Box>
                )}
                <Typography
                    variant="body1"
                    sx={{
                        fontSize: indent ? '1rem' : '1.125rem',
                        lineHeight: 1.4,
                        fontWeight: 'inherit',
                    }}
                >
                    {label}
                </Typography>
            </Box>
        </ListItemButton>
    );
}

export default EditFormNavItem;
