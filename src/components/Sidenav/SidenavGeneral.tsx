import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { isSelected } from './Sidenav.helpers';
import { SIDENAV_GENERAL_ITEMS } from './Sidenav.types';
import SidenavListButton from './SidenavListButton';

function SidenavGeneral({ expanded }: { expanded: boolean }) {
    const { pathname } = useLocation();

    return (
        <Box>
            {SIDENAV_GENERAL_ITEMS.map((item) => {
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
