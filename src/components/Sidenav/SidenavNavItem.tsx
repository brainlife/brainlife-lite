import { Box, Menu, MenuItem } from '@mui/material';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ISidenavItem } from './Sidenav.types';
import { isSelected } from './Sidenav.helpers';
import SidenavListButton from './SidenavListButton';
import SidenavListButtonExpanded from './SidenavListButtonExpanded';
import SidenavListButtonMini from './SidenavListButtonMini';

function SidenavNavItem({
    item,
    sidenavExpanded,
    pathname,
}: {
    item: ISidenavItem;
    sidenavExpanded: boolean;
    pathname: string;
}) {
    const hasChildren = !!item.children?.length;
    const activeChild = hasChildren && (item.children?.some((child) => isSelected(child.matchPath, pathname)) ?? false);
    const parentSelected = isSelected(item.matchPath, pathname);

    const [manualOpen, setManualOpen] = useState<boolean | null>(null);
    const childrenExpanded = manualOpen ?? !!activeChild;

    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);

    if (!hasChildren) {
        return (
            <SidenavListButton
                sidenavExpanded={sidenavExpanded}
                name={item.name}
                icon={item.icon}
                path={item.path}
                selected={isSelected(item.matchPath, pathname)}
                disabled={item.disabled}
                {...item.buttonProps}
            />
        );
    }

    if (!sidenavExpanded) {
        return (
            <>
                <SidenavListButtonMini
                    name={item.name}
                    icon={item.icon}
                    selected={parentSelected}
                    disabled={item.disabled}
                    onClick={(event) => setMenuAnchor(event.currentTarget)}
                    {...item.buttonProps}
                />
                <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={() => setMenuAnchor(null)}
                    anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                    slotProps={{ paper: { sx: { minWidth: 160 } } }}
                >
                    {item.children!.map((child) => (
                        <MenuItem
                            key={child.name}
                            component={child.path && !child.disabled ? Link : 'li'}
                            to={child.path}
                            disabled={child.disabled}
                            selected={isSelected(child.matchPath, pathname)}
                            onClick={() => setMenuAnchor(null)}
                            sx={{ typography: 'body2', gap: 1 }}
                        >
                            {child.icon}
                            {child.name}
                        </MenuItem>
                    ))}
                </Menu>
            </>
        );
    }

    return (
        <Box sx={{ width: '100%', overflow: 'hidden' }}>
            <SidenavListButtonExpanded
                name={item.name}
                icon={item.icon}
                path={item.path}
                selected={parentSelected}
                disabled={item.disabled}
                hasChildren
                childrenOpen={childrenExpanded}
                onToggleChildren={() => setManualOpen((previous) => !(previous ?? !!activeChild))}
                {...item.buttonProps}
            />
            {childrenExpanded && (
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 0.25,
                        overflow: 'hidden',
                    }}
                >
                    {item.children!.map((child) => (
                        <SidenavListButtonExpanded
                            key={child.name}
                            isChild
                            name={child.name}
                            icon={child.icon}
                            path={child.path}
                            selected={isSelected(child.matchPath, pathname)}
                            disabled={child.disabled}
                            {...child.buttonProps}
                        />
                    ))}
                </Box>
            )}
        </Box>
    );
}

export default SidenavNavItem;
