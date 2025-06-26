import { Box } from '@mui/material';
import { useLocation } from 'react-router-dom';
import { isSelected } from './Sidebar.helpers';
import { ISidebarItem } from './Sidebar.types';
import SidebarListButton from './SidebarListButton';

function SidebarListItem({
    name,
    icon,
    expanded,
    description,
    matchPath: matchPathArgs,
    path,
    isVisible,
    buttonProps = {},
}: ISidebarItem & { isVisible: boolean; expanded: boolean }) {
    const { pathname } = useLocation();
    console.log({ matchPathArgs, pathname });
    const selected = isSelected(matchPathArgs, pathname);

    return (
        <Box style={{ display: isVisible ? 'block' : 'none' }}>
            {
                <SidebarListButton
                    expanded={expanded}
                    name={name}
                    description={description}
                    icon={icon}
                    selected={selected}
                    path={path}
                    {...buttonProps}
                />
            }
        </Box>
    );
}

export default SidebarListItem;
