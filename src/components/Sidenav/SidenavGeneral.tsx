import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { isSelected } from './Sidenav.helpers';
import { SIDENAV_GENERAL_ITEMS } from './Sidenav.types';
import SidenavListButton from './SidenavListButton';
import { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';

function SidenavGeneral({ expanded }: { expanded: boolean }) {
    const { pathname } = useLocation();
    const { auth } = useAuth();

    const SIDENAV_GENERAL_ITEMS_FILTERED = useMemo(() => {
        const isAuthenticated = !!auth.jwt;

        if (!isAuthenticated) {
            return SIDENAV_GENERAL_ITEMS.filter((item) => !['/assistant', '/dashboard'].includes(item.path ?? ''));
        }

        return SIDENAV_GENERAL_ITEMS;
    }, [auth.jwt]);

    return (
        <Box>
            {SIDENAV_GENERAL_ITEMS_FILTERED.map((item) => {
                const selected = isSelected(item.matchPath, pathname);
                return (
                    <SidenavListButton
                        key={item.path}
                        expanded={expanded}
                        name={item.name}
                        description={item.description}
                        icon={item.icon}
                        path={item.path}
                        selected={selected}
                        {...item.buttonProps}
                    />
                );
            })}
        </Box>
    );
}

export default SidenavGeneral;
