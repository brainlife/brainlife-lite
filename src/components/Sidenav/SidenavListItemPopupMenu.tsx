// import {
//     Box,
//     Button,
//     ButtonProps,
//     Heading,
//     Menu,
//     MenuButton,
//     MenuItem,
//     MenuList,
//     Portal,
//     Text,
// } from '@chakra-ui/react';

import { Box, ButtonProps, Menu, MenuItem } from '@mui/material';
import SidenavListButton from './SidenavListButton';
import { useState, MouseEvent } from 'react';

function SidenavListItemPopupMenu({
    icon,
    name,
    children = [],
    expanded,
    buttonProps,
}: {
    name: string;
    icon: JSX.Element;
    children: {
        name: string;
        icon: JSX.Element;
        onClick: () => void;
    }[];
    description?: string;
    expanded?: boolean;
    buttonProps?: ButtonProps;
}) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <Box>
            <SidenavListButton {...buttonProps} expanded={expanded} name={name} icon={icon} onClick={handleClick} />
            <Menu
                anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        sx: {
                            minWidth: '200px',
                        },
                    },
                }}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
            >
                {children.map((child) => (
                    <MenuItem key={child.name} onClick={child.onClick}>
                        <Box>{child.icon}</Box>
                        {child.name}
                    </MenuItem>
                ))}
            </Menu>
        </Box>
    );
}

export default SidenavListItemPopupMenu;
