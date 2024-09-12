import {
    Box,
    Button,
    ButtonProps,
    Heading,
    Menu,
    MenuButton,
    MenuItem,
    MenuList,
    Portal,
    Text,
} from '@chakra-ui/react';

function SidebarListItemPopupMenu({
    buttonProps = {},
    icon,
    name,
    description = '',
    children = [],
}: {
    name: string;
    icon: JSX.Element;
    children: {
        name: string;
        icon: JSX.Element;
        path: string | (() => void);
    }[];
    description?: string;
    buttonProps?: ButtonProps;
}) {
    return (
        <Box>
            <Menu placement="right">
                <MenuButton
                    as={Button}
                    _hover={{ bgColor: 'gray.600', color: 'white' }}
                    colorScheme="white"
                    variant="ghost"
                    w="100%"
                    display="flex"
                    justifyContent="start"
                    h="100%"
                    {...buttonProps}
                >
                    <Box display="flex" py="2" alignItems="center">
                        <Box mr="2">{icon}</Box>
                        <Box display="flex" flexDirection="column">
                            <Heading size="sm" display="flex" alignItems="center">
                                {name}
                            </Heading>
                            {description && (
                                <Text fontSize="12px" mt="4px" whiteSpace="wrap">
                                    {description}
                                </Text>
                            )}
                        </Box>
                    </Box>
                </MenuButton>
                <Portal>
                    <MenuList zIndex={99999}>
                        {children.map((child, index) => {
                            const handleNavigate = () => {
                                if (typeof child.path === 'string') {
                                    // TODO: handle path (when creating a settings page)
                                } else {
                                    child.path();
                                }
                            };

                            return (
                                <MenuItem key={index} icon={child.icon} onClick={handleNavigate}>
                                    {child.name}
                                </MenuItem>
                            );
                        })}
                    </MenuList>
                </Portal>
            </Menu>
        </Box>
    );
}

export default SidebarListItemPopupMenu;
