import useCopyDatasetsToProject from '@/hooks/useCopyDatasetsToProject';
import useGetUserProjects from '@/hooks/useGetUserProjects';
import { IDataset } from '@/models/Dataset.model';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Button,
    Icon,
    Input,
    Popover,
    PopoverArrow,
    PopoverBody,
    PopoverCloseButton,
    PopoverContent,
    PopoverHeader,
    PopoverTrigger,
    Portal,
    Spinner,
    Text,
    useToast,
} from '@chakra-ui/react';
import { Row } from '@tanstack/react-table';
import { Copy } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';

function DataTableFooterActionCopy({ selectedItems }: { selectedItems: Row<IDataset>[] }) {
    const handleCopy = () => {};
    const { projectId } = useParams<{ projectId: string }>();
    const toast = useToast();
    const { data, isLoading } = useGetUserProjects();
    const { mutate: copyDatasetsToProject, isPending } = useCopyDatasetsToProject();

    const [searchedValue, setSearchedValue] = useState('');

    const totalProjects = [...(data?.owns?.projects || []), ...(data?.memberOf?.projects || [])];

    const filteredProject = totalProjects.filter(
        (project) => project._id !== projectId && project.name.toLowerCase().includes(searchedValue.toLowerCase())
    );

    const handleCopyData = (project: IProject, onClose: () => void) => {
        copyDatasetsToProject(
            {
                datasetIds: selectedItems.map((item) => item.original._id as string),
                projectToCopyTo: project._id,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Dataset(s) copied',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
                onError: () => {
                    toast({
                        title: 'There was an error',
                        status: 'error',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
                onSettled: () => {
                    onClose();
                },
            }
        );
    };

    return (
        <Popover
            onClose={() => {
                setSearchedValue('');
            }}
        >
            {({ onClose }) => (
                <>
                    <PopoverTrigger>
                        <Button onClick={handleCopy} size={{ base: 'xs', xl: 'sm' }} ml="2" colorScheme="primary">
                            <Icon mr="2">
                                <Copy />
                            </Icon>
                            Copy
                        </Button>
                    </PopoverTrigger>
                    <Portal>
                        <PopoverContent>
                            <PopoverArrow />
                            <PopoverHeader fontSize="sm" fontWeight="bold">
                                Choose a project to copy this data to
                            </PopoverHeader>
                            <PopoverCloseButton />
                            <PopoverBody>
                                {isLoading || isPending ? (
                                    <Box w="100%" textAlign="center">
                                        <Spinner />
                                    </Box>
                                ) : (
                                    <Box>
                                        <Input
                                            value={searchedValue}
                                            onChange={(e) => setSearchedValue(e.target.value)}
                                            size="sm"
                                            placeholder="Search for projects"
                                        />
                                        <Box my="2" maxH="100px">
                                            {(filteredProject || []).map((project) => (
                                                <Box
                                                    onClick={() => handleCopyData(project, onClose)}
                                                    _hover={{ bgColor: 'gray.50', cursor: 'pointer' }}
                                                    key={project._id}
                                                    py="1"
                                                    px="2"
                                                >
                                                    <Text fontSize="sm">{project.name}</Text>
                                                </Box>
                                            ))}
                                        </Box>
                                    </Box>
                                )}
                            </PopoverBody>
                        </PopoverContent>
                    </Portal>
                </>
            )}
        </Popover>
    );
}

export default DataTableFooterActionCopy;
