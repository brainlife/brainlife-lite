import UserProjectsSelector from '@/components/UserProjectsSelector';
import useCopyDatasetsToProject from '@/hooks/useCopyDatasetsToProject';
import { IDataset } from '@/models/Dataset.model';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Button,
    Icon,
    Popover,
    PopoverArrow,
    PopoverBody,
    PopoverCloseButton,
    PopoverContent,
    PopoverHeader,
    PopoverTrigger,
    Portal,
    Tooltip,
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
    const { mutate: copyDatasetsToProject, isPending } = useCopyDatasetsToProject();
    const [selectedProject, setSelectedProject] = useState<IProject>();

    const handleCopyData = (onClose: () => void) => {
        if (!selectedProject?._id) return;
        copyDatasetsToProject(
            {
                datasetIds: selectedItems.map((item) => item.original._id as string),
                projectToCopyTo: selectedProject._id,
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
                setSelectedProject(undefined);
            }}
        >
            {({ onClose }) => (
                <>
                    <Tooltip label="Copy data to project">
                        <Box display="inline-block">
                            <PopoverTrigger>
                                <Button
                                    onClick={handleCopy}
                                    size={{ base: 'xs', xl: 'sm' }}
                                    colorScheme="primary"
                                    variant="solid"
                                >
                                    <Icon color="primary" style={{ marginRight: '4px' }}>
                                        <Copy style={{ color: 'white' }} />
                                    </Icon>
                                    Copy ({selectedItems.length})
                                </Button>
                            </PopoverTrigger>
                        </Box>
                    </Tooltip>
                    <Portal>
                        <PopoverContent>
                            <PopoverArrow />
                            <PopoverHeader fontSize="sm" fontWeight="bold">
                                Choose a project to copy this data to
                            </PopoverHeader>
                            <PopoverCloseButton />
                            <PopoverBody>
                                <UserProjectsSelector
                                    omitProjectFromOptions={projectId}
                                    onSelectProject={setSelectedProject}
                                    selectedProject={selectedProject}
                                />
                                <Box display="flex" justifyContent="space-between" mt="4">
                                    <Button
                                        onClick={() => onClose()}
                                        variant="solid"
                                        colorScheme="red"
                                        size="sm"
                                        w="48%"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        variant="solid"
                                        colorScheme="primary"
                                        size="sm"
                                        w="48%"
                                        isLoading={isPending}
                                        onClick={() => handleCopyData(onClose)}
                                        isDisabled={!selectedProject}
                                    >
                                        Submit
                                    </Button>
                                </Box>
                            </PopoverBody>
                        </PopoverContent>
                    </Portal>
                </>
            )}
        </Popover>
    );
}

export default DataTableFooterActionCopy;
