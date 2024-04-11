import { AddIcon } from '@chakra-ui/icons';
import {
    Badge,
    Box,
    Button,
    Heading,
    Input,
    InputGroup,
    InputRightElement,
    Table,
    TableContainer,
    Tbody,
    Td,
    Th,
    Thead,
    Tr,
} from '@chakra-ui/react';
import { ListFilter } from 'lucide-react';

function ProjectDataDatabase() {
    return (
        <Box mt="6">
            <TableContainer>
                <Table variant="striped" size="sm">
                    <Thead>
                        <Tr>
                            <Th>
                                <Box mb="2">
                                    <Heading mb="2" size="xs">
                                        Subject
                                    </Heading>
                                    <InputGroup size="sm">
                                        <InputRightElement>
                                            <ListFilter size="18" />
                                        </InputRightElement>
                                        <Input />
                                    </InputGroup>
                                </Box>
                            </Th>
                            <Th>
                                <Box mb="2">
                                    <Heading mb="2" size="xs">
                                        Datatype
                                    </Heading>
                                    <InputGroup size="sm">
                                        <InputRightElement>
                                            <ListFilter size="18" />
                                        </InputRightElement>
                                        <Input />
                                    </InputGroup>
                                </Box>
                            </Th>
                            <Th>
                                <Box mb="2">
                                    <Heading mb="2" size="xs">
                                        App/Description
                                    </Heading>
                                    <InputGroup size="sm">
                                        <InputRightElement>
                                            <ListFilter size="18" />
                                        </InputRightElement>
                                        <Input />
                                    </InputGroup>
                                </Box>
                            </Th>
                            <Th>
                                <Box mb="2">
                                    <Heading mb="2" size="xs">
                                        Create Date
                                    </Heading>
                                    <InputGroup size="sm">
                                        <InputRightElement>
                                            <ListFilter size="18" />
                                        </InputRightElement>
                                        <Input />
                                    </InputGroup>
                                </Box>
                            </Th>
                            <Th>
                                <Box mb="2">
                                    <Heading mb="2" size="xs">
                                        Size
                                    </Heading>
                                    <InputGroup size="sm">
                                        <InputRightElement>
                                            <ListFilter size="18" />
                                        </InputRightElement>
                                        <Input />
                                    </InputGroup>
                                </Box>
                            </Th>
                            <Th>
                                <Box mb="2">
                                    <Heading mb="2" size="xs">
                                        Tags
                                    </Heading>
                                    <Button rightIcon={<AddIcon fontSize="16" />} size="xs">
                                        Filter by Tag
                                    </Button>
                                </Box>
                            </Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        <Tr>
                            <Td>01</Td>
                            <Td>tractmeasures</Td>
                            <Td>Tract Analysis Profiles</Td>
                            <Td>2/26/2024, 11:00:22 AM</Td>
                            <Td>17.38 MB</Td>
                            <Td>
                                <Badge mr="1" variant="outline" color="gray">
                                    Run 1
                                </Badge>
                                <Badge variant="outline" color="gray">
                                    Run 2
                                </Badge>
                            </Td>
                        </Tr>
                        <Tr>
                            <Td></Td>
                            <Td>tractmeasures</Td>
                            <Td>Tract Analysis Profiles</Td>
                            <Td>2/26/2024, 11:00:22 AM</Td>
                            <Td>16.33 MB</Td>
                            <Td>
                                <Box display="flex" flexWrap="wrap">
                                    <Badge m="2px" variant="outline" color="gray">
                                        Aligned
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        Run 2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        11_22_2022
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                    <Badge m="2px" variant="outline" color="gray">
                                        round__2
                                    </Badge>
                                </Box>
                            </Td>
                        </Tr>
                        <Tr>
                            <Td></Td>
                            <Td>tractmeasures</Td>
                            <Td>Tract Analysis Profiles</Td>
                            <Td>2/26/2024, 11:00:22 AM</Td>
                            <Td>12.93 MB</Td>
                            <Td>
                                <Badge mr="1" variant="outline" color="gray">
                                    round__2
                                </Badge>
                            </Td>
                        </Tr>
                    </Tbody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default ProjectDataDatabase;
