import { Box } from '@chakra-ui/react';
import { useLocation } from 'react-router-dom';
import { isSelected } from './Sidebar.helpers';
import { ISidebarItem } from './Sidebar.types';
import SidebarListButton from './SidebarListButton';

function SidebarListItem({
    name,
    icon,
    description,
    children,
    matchPath: matchPathArgs,
    path,
    isVisible,
    buttonProps = {},
}: ISidebarItem & { isVisible: boolean }) {
    const { pathname } = useLocation();
    const selected = isSelected(matchPathArgs, pathname);

    return (
        <Box mb="1" display={isVisible ? 'block' : 'none'}>
            <SidebarListButton
                name={name}
                description={description}
                icon={icon}
                selected={selected}
                path={path}
                {...buttonProps}
            />
            <Box>
                {children.map((child) => {
                    const childSelected = isSelected(child.matchPath, pathname);

                    return (
                        <SidebarListButton
                            key={child.path}
                            name={child.name}
                            description={child.description}
                            icon={
                                <Box
                                    borderLeft="3px solid"
                                    borderBottom="3px solid"
                                    borderBottomLeftRadius={3}
                                    w="10px"
                                    h="10px"
                                    mr="2"
                                ></Box>
                            }
                            selected={childSelected}
                            path={child.path}
                            pl="14"
                            display="flex"
                            alignItems="flex-start"
                        />
                    );
                })}
            </Box>
        </Box>
    );
}

export default SidebarListItem;
