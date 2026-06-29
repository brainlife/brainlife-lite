import DatatypeChakra from '@/components/DatatypeChakra';
import UserProjectsSelectorChakra from '@/components/UserProjectsSelectorChakra';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataType } from '@/models/App.model';
import { IProject } from '@/models/Project.model';
import {
    Box,
    Button,
    Checkbox,
    FormControl,
    FormLabel,
    Icon,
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
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { datasetQueries } from '@/hooks/datasetQueries';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import useCopyCollectionToProject from '@/hooks/useCopyCollectionToProject';
import CollectionsPageCopyButtonNew from './CollectionsPageCopyButtonNew';

function CollectionsPageCopyButton() {
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: currentVersion } = useGetDataladCollectionById(collectionId);
    const [selectedDatatypes, setSelectedDatatypes] = useState<IDataType[]>([]);
    const [createNewProject, setCreateNewProject] = useState<'new' | 'existing'>('new');
    const [selectedProject, setSelectedProject] = useState<IProject>();
    const { mutate, isPending } = useCopyCollectionToProject();
    const toast = useToast();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const datatypes = Object.entries(currentVersion?.stats?.datatypes || {}).map(([key, value]) => {
        return {
            datatype: datatypesMap?.get(key)?.datatype,
            count: value,
        };
    });

    const handleSelectDatatype = (datatype: IDataType | undefined) => {
        if (!datatype) return;
        setSelectedDatatypes((prev) => {
            if (prev.some(({ _id }) => _id === datatype._id)) {
                return prev.filter(({ _id }) => _id !== datatype._id);
            } else {
                return [...prev, datatype];
            }
        });
    };

    const handleAddCollectionToProject = (projectId: string | undefined, onClose: () => void) => {
        if (!collectionId || !projectId) return;
        mutate(
            {
                projectId: projectId,
                collectionId: collectionId,
                datatypeIds: selectedDatatypes.map(({ _id }) => _id as string),
            },
            {
                onSuccess: async () => {
                    toast({
                        title: 'Dataset(s) copied',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });
                    await queryClient.invalidateQueries({
                        queryKey: datasetQueries.project.id(projectId, undefined).queryKey,
                    });
                    navigate(`/projects/${projectId}/workflow/data/objects`);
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
                setSelectedDatatypes([]);
                setCreateNewProject('new');
                setSelectedProject(undefined);
            }}
        >
            {({ onClose }) => (
                <>
                    <PopoverTrigger>
                        <Button size="md" w="120px" ml="2" colorScheme="primary">
                            {/* <Icon mr="2">
                                <Copy />
                            </Icon> */}
                            Copy
                            <Icon ml="2">
                                <ChevronDown />
                            </Icon>
                        </Button>
                    </PopoverTrigger>
                    <Portal>
                        <PopoverContent>
                            <PopoverArrow />
                            <PopoverHeader fontSize="sm" fontWeight="bold">
                                Copy collection data to project
                            </PopoverHeader>
                            <PopoverCloseButton />
                            <PopoverBody maxH="90vh" overflowY="auto">
                                {isLoading ? (
                                    <Box w="100%" textAlign="center">
                                        <Spinner />
                                    </Box>
                                ) : (
                                    <Box>
                                        <FormLabel fontSize="sm" color="muted">
                                            1. Select the datatypes to copy over
                                        </FormLabel>
                                        {datatypes.map(({ datatype, count }, index) => (
                                            <FormControl key={datatype?._id || index} display="flex">
                                                <Checkbox
                                                    isChecked={selectedDatatypes.some(
                                                        ({ _id }) => _id === datatype?._id
                                                    )}
                                                    onChange={() => handleSelectDatatype(datatype)}
                                                    mr="2"
                                                    mb="2"
                                                    display="block"
                                                    size="lg"
                                                ></Checkbox>
                                                <DatatypeChakra
                                                    name={datatype?.name || ''}
                                                    supportsJupyterNotebook={!!datatype?.groupAnalysis}
                                                    validator={!!datatype?.validator}
                                                    datatypeTags={[]}
                                                />
                                                <Text fontSize="sm" ml="2" color="muted">
                                                    {count}
                                                </Text>
                                            </FormControl>
                                        ))}
                                        {selectedDatatypes.length > 0 && (
                                            <>
                                                <FormLabel fontSize="sm" color="muted">
                                                    2. Copy data to a new project, or select an existing one
                                                </FormLabel>
                                                <Box mb="2">
                                                    <Button
                                                        size="xs"
                                                        w="50%"
                                                        colorScheme="primary"
                                                        variant={createNewProject === 'new' ? 'solid' : 'outline'}
                                                        borderRightRadius={0}
                                                        onClick={() => setCreateNewProject('new')}
                                                    >
                                                        New project
                                                    </Button>
                                                    <Button
                                                        size="xs"
                                                        w="50%"
                                                        colorScheme="primary"
                                                        variant={createNewProject === 'existing' ? 'solid' : 'outline'}
                                                        borderLeftRadius={0}
                                                        onClick={() => setCreateNewProject('existing')}
                                                    >
                                                        Existing project
                                                    </Button>
                                                </Box>

                                                {createNewProject === 'new' ? (
                                                    <CollectionsPageCopyButtonNew
                                                        onClose={onClose}
                                                        onCreateNewProject={(projectId) =>
                                                            handleAddCollectionToProject(projectId, onClose)
                                                        }
                                                        collection={currentVersion}
                                                    />
                                                ) : (
                                                    <Box>
                                                        <UserProjectsSelectorChakra
                                                            omitProjectFromOptions={undefined}
                                                            selectedProject={selectedProject}
                                                            onSelectProject={setSelectedProject}
                                                        />
                                                        <Box display="flex" justifyContent="space-between" mt="4">
                                                            <Button
                                                                onClick={onClose}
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
                                                                onClick={() =>
                                                                    handleAddCollectionToProject(
                                                                        selectedProject?._id,
                                                                        onClose
                                                                    )
                                                                }
                                                                isDisabled={!selectedProject}
                                                            >
                                                                Submit
                                                            </Button>
                                                        </Box>
                                                    </Box>
                                                )}
                                            </>
                                        )}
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

export default CollectionsPageCopyButton;
