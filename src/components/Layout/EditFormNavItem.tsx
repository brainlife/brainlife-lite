import { Box, ListItemButton, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { editFormNavItemSx } from './EditFormNavItem.consts';

function EditFormNavItem({
    label,
    icon,
    isActive,
    onClick,
    indent = false,
}: {
    label: string | ReactNode;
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
                ...(indent && { pl: 2.5 }),
                '&:hover': {
                    bgcolor: 'background.paper',
                    borderColor: '#c9d7e6',
                    color: '#215d96',
                },
                '&:focus-visible': {
                    bgcolor: 'background.paper',
                    borderColor: '#c9d7e6',
                    color: '#215d96',
                },
                fontWeight: isActive ? 700 : 500,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    width: 20,
                    height: 20,
                    color: 'inherit',
                    opacity: isActive ? 1 : 0.88,
                }}
            >
                {icon && (
                    <Box component="span" sx={{ display: 'flex', alignItems: 'center', color: 'inherit' }}>
                        {icon}
                    </Box>
                )}
            </Box>
            <Box sx={{ minWidth: 0 }}>
                {typeof label === 'string' ? (
                    <Typography
                        variant="body2"
                        sx={{
                            fontSize: '0.8rem',
                            lineHeight: 1.2,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {label}
                    </Typography>
                ) : (
                    label
                )}
            </Box>
        </ListItemButton>
    );
}

export default EditFormNavItem;
