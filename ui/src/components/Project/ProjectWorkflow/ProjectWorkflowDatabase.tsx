import { AddIcon } from '@chakra-ui/icons';
import {
    Badge,
    Box,
    Button,
    Link as ChakraLink,
    Checkbox,
    Heading,
    Input,
    InputGroup,
    InputRightElement,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Th,
    Thead,
    Tr,
} from '@chakra-ui/react';
import { ArrowDown, BookCheck, ListFilter, UploadIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import ExpandableText from '../../ExpandableText';

const dataSubjects: {
    id: string;
    subject: string;
    datatype: {
        name: string;
        color: string;
        supportsJupyterNotebook: boolean;
        datatypeTags: string[];
    };
    description: string;
    createDate: string;
    size: string;
    tags: string[];
}[] = [
    {
        id: '1',
        subject: '01 / 1',
        datatype: {
            name: 'tractmeasures',
            supportsJupyterNotebook: true,
            color: 'orange',
            datatypeTags: [],
        },
        description: 'Tract Analysis Profiles',
        createDate: '2/26/2024, 11:00:22 AM',
        size: '17.38 MB',
        tags: ['RUN 1', 'RUN 2'],
    },
    {
        id: '2',
        subject: '',
        datatype: {
            name: 'tractmeasures',
            supportsJupyterNotebook: true,
            color: 'orange',
            datatypeTags: [],
        },
        description: 'Tract Analysis Profiles',
        createDate: '2/26/2024, 11:00:22 AM',
        size: '12.11 MB',
        tags: ['RUN 1', 'RUN 2'],
    },
    {
        id: '3',
        subject: '',
        datatype: {
            name: 'tensor',
            supportsJupyterNotebook: true,
            color: 'darkred',
            datatypeTags: ['fsl'],
        },
        description: 'FSL DTIFIT',
        createDate: '3/5/2021, 5:26:09 AM',
        size: '8.91 MB',
        tags: ['sos__denoised__hu', 'good__mask'],
    },
    {
        id: '4',
        subject: '',
        datatype: {
            name: 'noddi',
            supportsJupyterNotebook: false,
            color: 'green',
            datatypeTags: [],
        },
        description: 'Noddi Amico',
        createDate: '3/4/2021, 3:10:28 PM',
        size: '11.87 MB',
        tags: ['sos__denoised__hu', 'good__mask'],
    },
    {
        id: '5',
        subject: '',
        datatype: {
            name: 'dwi',
            supportsJupyterNotebook: false,
            color: 'green',
            datatypeTags: ['preprocessed', 'old__sequence'],
        },
        description: '___dtv',
        createDate: '3/3/2021, 11:02:36 PM',
        size: '458.11 MB',
        tags: ['sos__denoised__hu', 'good__mask'],
    },
    {
        id: '6',
        subject: '',
        datatype: {
            name: 'mask',
            supportsJupyterNotebook: true,
            color: 'purple',
            datatypeTags: ['preprocessed, dwi', 'brain', 'another another another'],
        },
        description: 'FSL Brain Extraction (BET) on DWI',
        createDate: '3/3/2021, 1:42:30 PM',
        size: '30.72 kB',
        tags: ['old_sequence_topup_eddy', 'update'],
    },
    {
        id: '7',
        subject: '01 / 2',
        datatype: {
            name: 'noddi',
            supportsJupyterNotebook: false,
            color: 'green',
            datatypeTags: [],
        },
        description: 'Tract Analysis Profiles',
        createDate: '3/6/2021, 10:11:00 PM',
        size: '12.19 MB',
        tags: ['sos__denoised__hu', 'good__mask'],
    },
    {
        id: '8',
        subject: '',
        datatype: {
            name: 'raw',
            supportsJupyterNotebook: false,
            color: 'darkgreen',
            datatypeTags: ['qa__image', 'noddi'],
        },
        description: 'Generate Images of tensor',
        createDate: '2/9/2021, 3:42:55 AM',
        size: '174.08 kB',
        tags: ['sos__denoised__hu'],
    },
    {
        id: '9',
        subject: '',
        datatype: {
            name: 'anat/t1w',
            supportsJupyterNotebook: false,
            color: 'green',
            datatypeTags: ['image 7', 'session 2'],
        },
        description: 'validation',
        createDate: '5/30/2020, 4:38:08 PM',
        size: '13.64 MB',
        tags: ['session 2', 'image 3', 'image__3'],
    },
    {
        id: '10',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: ['image__28', 'session__!'],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '10.84 MB',
        tags: ['image__30', 'session__1', 'AP'],
    },
    {
        id: '11',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '12',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '13',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '14',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '15',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '16',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '17',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
    {
        id: '18',
        subject: '',
        datatype: {
            name: 'anat/t2w',
            supportsJupyterNotebook: false,
            color: '#c2bc00',
            datatypeTags: [],
        },
        description: '___dtv',
        createDate: '1/26/2021, 9:12:10 PM',
        size: '4.23 MB',
        tags: [],
    },
];

function ProjectWorkflowDatabase() {
    return (
        <Box mt="4" mb={10}>
            <Box display="flex" alignItems="center" mb="4" justifyContent="space-between">
                <Button w="222px" leftIcon={<UploadIcon size="18" />} colorScheme="green">
                    Upload data
                </Button>
                <Text>
                    Want to play with the data?{' '}
                    <ChakraLink as={Link} to="../../playground" color="blue">
                        Open the Playground
                    </ChakraLink>
                </Text>
            </Box>
            <TableContainer overflowY="auto" overflow="auto" maxHeight={`calc(100vh`}>
                <Table variant="striped" size="sm">
                    <Thead>
                        <Tr>
                            <Th>
                                <Checkbox borderColor="gray" />
                            </Th>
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
                                <Box mb="10" display="flex">
                                    <Heading mb="2" size="xs">
                                        Create Date
                                    </Heading>
                                    <ArrowDown size={16} style={{ marginLeft: '10px' }} />
                                </Box>
                            </Th>
                            <Th>
                                <Box mb="2">
                                    <Box mb="10" display="flex">
                                        <Heading mb="2" size="xs">
                                            Size
                                        </Heading>
                                        <ArrowDown size={16} style={{ marginLeft: '10px' }} />
                                    </Box>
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
                        {dataSubjects.map((dataSubject) => (
                            <Tr key={dataSubject.id}>
                                <Td>
                                    <Checkbox borderColor="gray" />
                                </Td>
                                <Td whiteSpace="break-spaces" fontWeight="bold">
                                    {dataSubject.subject}
                                </Td>
                                <Td>
                                    <ExpandableText
                                        noOfLines={1}
                                        textProps={{ whiteSpace: 'break-spaces' }}
                                        text={
                                            <Box>
                                                <Text color={dataSubject.datatype.color} display="inline" mr="2px">
                                                    {dataSubject.datatype.supportsJupyterNotebook && (
                                                        <BookCheck
                                                            style={{ display: 'inline', marginRight: '2px' }}
                                                            size={14}
                                                        />
                                                    )}
                                                    {dataSubject.datatype.name}
                                                </Text>
                                                {dataSubject.datatype.datatypeTags.map((tag) => (
                                                    <Badge key={tag} m="2px" variant="outline" color="gray">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </Box>
                                        }
                                    />
                                </Td>
                                <Td>
                                    <ExpandableText
                                        noOfLines={2}
                                        textProps={{ whiteSpace: 'break-spaces' }}
                                        text={dataSubject.description}
                                    />
                                </Td>
                                <Td>{dataSubject.createDate}</Td>
                                <Td>{dataSubject.size}</Td>
                                <Td>
                                    <ExpandableText
                                        noOfLines={2}
                                        textProps={{ whiteSpace: 'break-spaces' }}
                                        text={
                                            <>
                                                {dataSubject.tags.map((tag) => (
                                                    <Badge key={tag} m="2px" variant="outline" color="gray">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </>
                                        }
                                    />
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default ProjectWorkflowDatabase;
