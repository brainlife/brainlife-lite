import { IDataset } from '@/models/Dataset.model';
import { Box, Button, Heading, Menu, MenuButton, MenuItem, MenuList, Tooltip, Text, Portal } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';
import SelectDatatypeVisualizer from './SelectDatatypeVisualizer';
import { Server } from 'http';
import { ChevronDownIcon, Eye, Monitor } from 'lucide-react';

export function DataTableActions({ row }: CellContext<IDataset, unknown>) {
    if (row.getIsGrouped()) {
        return null;
    }

    return (
        <Box>
            <SelectDatatypeVisualizer dataset={row.original} />
            {/* <Menu preventOverflow boundary="clippingParents">
                <MenuButton
                    size="xs"
                    colorScheme="primary"
                    as={Button}
                    rightIcon={<ChevronDownIcon />}
                    leftIcon={<Eye size={16} />}
                >
                    Visualize
                </MenuButton>
                <MenuList maxH="40vh" overflowY="scroll" maxW="400px">
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                    <MenuItem display="flex" alignItems="center" maxW="400px">
                        <Box marginRight="10px">testing</Box>
                        <Box display="flex" justifyContent="space-between" width="100%">
                            <Box whiteSpace="wrap">
                                <Heading size="xs" display="flex">
                                    Lorem ipsum, dolor sit amet consectetur adipisicing elit. Magnam sapiente debi
                                </Heading>
                                <Text color="muted" fontSize="xs">
                                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam ex error eaque
                                    porro, delectus impedit. Minima sint ipsum ut mi
                                </Text>
                            </Box>
                        </Box>
                    </MenuItem>
                </MenuList>
            </Menu> */}
        </Box>
    );
}
