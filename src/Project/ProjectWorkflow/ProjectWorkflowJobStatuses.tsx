import {
    Badge,
    Box,
    Button,
    FormControl,
    IconButton,
    Input,
    Select,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Th,
    Thead,
    Tr,
} from '@chakra-ui/react';
import { ChevronDown, ChevronUp, TrashIcon } from 'lucide-react';
import JobDetailedView from '../../components/JobDetailedView';

function ProjectWorkflowJobStatuses() {
    return (
        <Box>
            <Box my={8} display="flex">
                <Box
                    width={{
                        base: '650px',
                        md: '1000px',
                        lg: '1200px',
                    }}
                >
                    <Box mb={6} display="flex" justifyContent="flex-start">
                        <Button size="md" width="150px" colorScheme="red" rightIcon={<TrashIcon size="18" />}>
                            Delete this job
                        </Button>
                    </Box>
                    <Box>
                        <JobDetailedView />
                    </Box>
                </Box>
                <Box width="60px"></Box>
                <Box flexGrow={1}>
                    <Box position="sticky" top="1rem" width="100%">
                        <Box my={2} display="flex">
                            <FormControl size="sm">
                                <Input placeholder="Search for job" />
                            </FormControl>
                        </Box>
                        <Box my="2" display="flex" justifyContent="space-between">
                            <FormControl width="32%">
                                <Select value="all" placeholder="Status" size="sm">
                                    <option value="all">All</option>
                                    <option>Requested</option>
                                    <option>Running</option>
                                    <option>Complete</option>
                                    <option>Failed</option>
                                </Select>
                            </FormControl>
                            <FormControl width="32%">
                                <Select placeholder="Group By" value="automation" size="sm">
                                    <option value="automation">Automation</option>
                                    <option>App</option>
                                    <option>Datatype</option>
                                    <option>Subject</option>
                                </Select>
                            </FormControl>
                            <FormControl width="32%">
                                <Select placeholder="Sort by" value="date_created" size="sm">
                                    <option value="date_created">Date Created</option>
                                    <option value="last_modified">Last Modified</option>
                                </Select>
                            </FormControl>
                        </Box>
                        <Box>
                            <TableContainer maxHeight="calc(100vh - (72px + 32px) - 1.5rem)" overflowY="auto">
                                <Table size="sm">
                                    <Thead position="sticky" top="0" bgColor="white">
                                        <Tr>
                                            <Th padding="6px">Apps run</Th>
                                            <Th padding="6px">Job</Th>
                                            <Th padding="6px">Create Date</Th>
                                            <Th padding="6px">Last Updated</Th>
                                        </Tr>
                                    </Thead>
                                    <Tbody>
                                        <Tr>
                                            <Td padding="6px">
                                                <Text display="flex" alignItems="center">
                                                    <IconButton size="xs" mr="2" aria-label="expand">
                                                        <ChevronUp />
                                                    </IconButton>
                                                    DWI Pipeline
                                                </Text>
                                            </Td>
                                            <Td></Td>
                                            <Td></Td>
                                            <Td></Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="green" m="2px">
                                                    1: abc
                                                </Badge>
                                                <Badge colorScheme="green" m="2px">
                                                    2: def
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="green" m="2px">
                                                    1: abc
                                                </Badge>
                                                <Badge colorScheme="red" m="2px">
                                                    2: def
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px" maxW="90px" whiteSpace="break-spaces">
                                                <Badge
                                                    maxWidth="90px"
                                                    overflow="hidden"
                                                    textOverflow="ellipsis"
                                                    colorScheme="green"
                                                    m="2px"
                                                >
                                                    1: Freesurfer 7.1.1
                                                </Badge>
                                                <Badge colorScheme="green" m="2px">
                                                    2: FSL Anat
                                                </Badge>
                                                <Badge colorScheme="green" m="2px">
                                                    3: def
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="green" m="2px">
                                                    1: abc
                                                </Badge>
                                                <Badge colorScheme="red" m="2px">
                                                    2: def
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="green" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="green" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Text display="flex" alignItems="center">
                                                    <IconButton size="xs" mr="2" aria-label="expand">
                                                        <ChevronUp />
                                                    </IconButton>
                                                    Testing
                                                </Text>
                                            </Td>
                                            <Td></Td>
                                            <Td></Td>
                                            <Td></Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="green" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="red" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="red" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="red" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="red" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Badge colorScheme="red" m="2px">
                                                    1: abc
                                                </Badge>
                                            </Td>
                                            <Td padding="6px" wordBreak="break-word" whiteSpace="break-spaces">
                                                <Text noOfLines={1}>3q498h938gq9843q4</Text>
                                            </Td>
                                            <Td padding="6px">2021-01-01</Td>
                                            <Td padding="6px">2024-04-13</Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Text display="flex" alignItems="center">
                                                    <IconButton size="xs" mr="2" aria-label="expand">
                                                        <ChevronDown />
                                                    </IconButton>
                                                    Untitled
                                                </Text>
                                            </Td>
                                            <Td></Td>
                                            <Td></Td>
                                            <Td></Td>
                                        </Tr>
                                        <Tr>
                                            <Td padding="6px">
                                                <Text display="flex" alignItems="center">
                                                    <IconButton size="xs" mr="2" aria-label="expand">
                                                        <ChevronDown />
                                                    </IconButton>
                                                    Playground
                                                </Text>
                                            </Td>
                                            <Td></Td>
                                            <Td></Td>
                                            <Td></Td>
                                        </Tr>
                                    </Tbody>
                                </Table>
                            </TableContainer>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectWorkflowJobStatuses;
