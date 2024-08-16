import { Box, Button, Heading, Text } from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import { isSelected } from './Sidebar.helpers';
import { ISidebarItem } from './Sidebar.types';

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
            <Box mb="1">
                <Button
                    _hover={{ bgColor: 'gray.600', color: 'white' }}
                    bgColor={selected ? 'gray.600' : ''}
                    colorScheme="white"
                    variant="ghost"
                    w="100%"
                    as={Link}
                    display="flex"
                    justifyContent="start"
                    h="100%"
                    to={path}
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
                </Button>
            </Box>
            <Box>
                {children.map((child) => {
                    const childSelected = isSelected(child.matchPath, pathname);

                    return (
                        <Button
                            key={child.name}
                            _hover={{ bgColor: 'gray.600', color: 'white' }}
                            bgColor={childSelected ? 'gray.600' : ''}
                            colorScheme="white"
                            variant="ghost"
                            w="100%"
                            as={Link}
                            display="flex"
                            justifyContent="start"
                            h="100%"
                            pl="14"
                            mb="1"
                            to={child.path}
                        >
                            <Box display="flex" py="2" alignItems="start">
                                <Box
                                    borderLeft="3px solid"
                                    borderBottom="3px solid"
                                    borderBottomLeftRadius={3}
                                    w="10px"
                                    h="10px"
                                    mr="2"
                                ></Box>
                                <Box display="flex" flexDirection="column">
                                    <Heading size="xs" display="flex" alignItems="center">
                                        {child.name}
                                    </Heading>
                                    <Text fontSize="10px" mt="4px" whiteSpace="wrap">
                                        {child.description}
                                    </Text>
                                </Box>
                            </Box>
                        </Button>
                    );
                })}
            </Box>
        </Box>
    );
}

export default SidebarListItem;
