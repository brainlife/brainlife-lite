import { IAutocompleteBaseOption } from '@/components/AutocompleteChakra/AutocompleteChakra.types';
import AutocompleteCreatable from '@/components/AutocompleteChakra/AutocompleteCreatableChakra';
import AvatarProfileProjectUserChakra from '@/components/AvatarProfile/AvatarProfileProjectUserChakra';
import DatatypeChakra from '@/components/DatatypeChakra';
import ExpandableTextChakra from '@/components/ExpandableTextChakra';
import JSONEditor, { IJSON, IJSONObject } from '@/components/JSONEditor';
import TaskDataArchiveStatus, { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import useGetDatasetTagsInProjectByProjectId from '@/hooks/useGetAllDatasetTagsInProjectByProjectId';
import useGetAppById from '@/hooks/useGetAppById';
import useGetDatasetById from '@/hooks/useGetDatasetById';
import useGetResourcesByIds from '@/hooks/useGetResourcesByIds';
import useUpdateDatasetById from '@/hooks/useUpdateDatasetById';

import {
    Badge,
    Box,
    Button,
    FormControl,
    FormLabel,
    Heading,
    Input,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Skeleton,
    Tab,
    TabList,
    TabPanel,
    TabPanels,
    Tabs,
    Text,
    Textarea,
    useToast,
} from '@chakra-ui/react';
import { MultiValue } from 'chakra-react-select';
import prettyBytes from 'pretty-bytes';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import SelectDatatypeVisualizer from './SelectDatatypeVisualizer';
import DatasetModalProvenance from './DatasetModalProvenance';
import { ReactFlowProvider } from 'reactflow';

function DatasetModal({ onClose, isOpen, datasetId }: { onClose: () => void; isOpen: boolean; datasetId?: string }) {
    const { data: dataset, isLoading } = useGetDatasetById(datasetId);
    const { data: resource, isLoading: getResourceIsLoading } = useGetResourcesByIds(
        dataset?.prov?.task?.resource_id ? [dataset?.prov?.task?.resource_id] : []
    );
    const { projectId } = useParams<{ projectId: string }>();
    const { data: tags } = useGetDatasetTagsInProjectByProjectId(projectId);
    const [hasChanges, setHasChanges] = useState(false);
    const toast = useToast();
    const { mutate, isPending } = useUpdateDatasetById();
    const { data: appThatProducedDataset } = useGetAppById(dataset?.prov?.task?.config?._app as string);
    const [updatedDataset, setUpdatedDataset] = useState<{
        description: string;
        tags: string[];
        meta: IJSONObject;
        subject: string;
        session: string;
    }>({
        description: '',
        tags: [],
        meta: {},
        subject: '',
        session: '',
    });
    const ref = useRef(null);
    const [validState, setValidState] = useState<{
        isValid: boolean;
        message: string;
    }>({
        isValid: true,
        message: '',
    });

    useMemo(() => {
        if (!dataset) return;
        const updateMeta = JSON.parse(JSON.stringify(dataset.meta || {}));
        delete updateMeta.subject;
        delete updateMeta.session;

        setUpdatedDataset({
            description: dataset.desc || '',
            tags: dataset.tags || [],
            meta: updateMeta,
            subject: dataset?.meta?.subject || '',
            session: dataset?.meta?.session || '',
        });
    }, [dataset]);

    // only one tag will be added at a time
    const handleAddTag = (newValue: MultiValue<IAutocompleteBaseOption<string>>) => {
        const tag = newValue[0].value;
        if (updatedDataset.tags.includes(tag)) return;

        setHasChanges(true);
        setUpdatedDataset((prev) => ({
            ...prev,
            tags: [...prev.tags, ...newValue.map((tag) => tag.value)],
        }));
    };

    const handleSave = () => {
        if (!dataset?._id || !projectId) return;

        const updatedMeta: IJSONObject = {
            ...updatedDataset.meta,
            subject: updatedDataset.subject || (updatedDataset.meta.subject as string),
            session: updatedDataset.session || (updatedDataset.meta.session as string),
        };
        if (!updatedMeta.session) delete updatedMeta.session;

        mutate(
            {
                dataset: {
                    _id: dataset?._id,
                    desc: updatedDataset.description,
                    tags: updatedDataset.tags,
                    meta: updatedMeta,
                },
                projectId: projectId,
            },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated dataset',
                        status: 'success',
                        isClosable: true,
                        position: 'top-right',
                    });

                    setHasChanges(false);
                    setValidState({
                        isValid: true,
                        message: '',
                    });
                },
                onError: (err) => {
                    console.error(err);
                    toast({
                        title: 'There was an error',
                        status: 'error',
                        isClosable: true,
                        position: 'top-right',
                    });
                },
            }
        );
    };

    const handleClose = () => {
        setHasChanges(false);
        setValidState({
            isValid: true,
            message: '',
        });
        setUpdatedDataset({
            description: '',
            tags: [],
            meta: {},
            subject: '',
            session: '',
        });
        onClose();
    };

    const handleJSONValidate = useCallback((isValid: boolean) => {
        setHasChanges(true);
        setValidState({
            isValid: isValid,
            message: isValid ? '' : 'Invalid metadata/sidecar JSON!',
        });
    }, []);

    const handleJSONChange = useCallback((json: IJSON) => {
        setHasChanges(true);
        setUpdatedDataset((prev) => ({ ...prev, meta: json as IJSONObject }));
    }, []);

    const handleDeleteTag = (tag: string) => {
        setHasChanges(true);
        setUpdatedDataset((prev) => ({
            ...prev,
            tags: prev.tags.filter((t) => t !== tag),
        }));
    };

    const tagOptions = (tags || []).map((tag) => ({
        label: tag,
        value: tag,
    }));

    if (isLoading || getResourceIsLoading) {
        return (
            <Modal isOpen={isOpen} onClose={handleClose}>
                <ModalOverlay />
                <ModalContent minW="60vw">
                    <ModalHeader>Loading Datatype</ModalHeader>
                    <ModalCloseButton />
                    <ModalBody>
                        <Skeleton mb="4" w="100%" h="200px" />
                    </ModalBody>
                </ModalContent>
            </Modal>
        );
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose}>
            <ModalOverlay />
            <ModalContent minW="80vw" maxH="80vh" overflow="auto">
                <ModalHeader pr="12">
                    <Box display="flex" justifyContent="space-between">
                        <Box display="flex" alignItems="center" mb="1" flexWrap="wrap">
                            <DatatypeChakra
                                size="lg"
                                noOfLines={3}
                                name={dataset?.datatype?.name || ''}
                                datatypeTags={dataset?.datatype_tags || []}
                                supportsJupyterNotebook={dataset?.datatype?.groupAnalysis || false}
                                validator={!!dataset?.datatype?.validator}
                                onDeleteTag={handleDeleteTag}
                                tags={updatedDataset.tags || []}
                            />
                        </Box>
                        <Box display="flex" alignItems="start">
                            <SelectDatatypeVisualizer dataset={dataset ?? undefined} />
                        </Box>
                    </Box>

                    <ExpandableTextChakra
                        textProps={{ color: 'gray.400', fontSize: 'sm' }}
                        showMoreColor="secondary.200"
                        text={dataset?.datatype?.desc || ''}
                        noOfLines={3}
                    />
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Box mb="4" display="flex" justifyContent="space-between" w="100%">
                        <Box display="flex" flexDirection="column">
                            <Box display="flex" mb="3">
                                <Heading size="xs">Status:</Heading>
                                <Box ml="2">
                                    <TaskDataArchiveStatus datasetStatus={dataset?.status} />
                                </Box>
                            </Box>
                            <Box mb="3">
                                {resource?.resources[0].name && (
                                    <Box display="flex">
                                        <Heading size="xs">Resource Used:</Heading>
                                        <Badge ml="2" variant="outline">
                                            {resource?.resources[0].name || ''}
                                        </Badge>
                                    </Box>
                                )}
                            </Box>
                            {dataset?.status === EDatasetStatus.ARCHIVED && (
                                <Box display="flex" alignItems="flex-start">
                                    <Heading size="xs">Storage ({dataset?.storage}):</Heading>
                                    <Box ml="2">
                                        <Box display="flex">
                                            <Text fontSize="xs">
                                                {dataset.size && <>Size: {prettyBytes(dataset?.size || 0)}</>}
                                            </Text>
                                            <Text fontSize="xs">
                                                {dataset.storage_config?.path && (
                                                    <>Path: ({dataset.storage_config?.path})</>
                                                )}
                                            </Text>
                                        </Box>
                                        {dataset?.storage === 'copy' ? (
                                            <Text fontSize="xs">
                                                This dataset is a copy from{' '}
                                                {dataset?.storage_config?.project?.name || ''}
                                            </Text>
                                        ) : dataset?.storage === 'url' ? (
                                            <Box>
                                                <Text fontSize="sm">URL</Text>
                                                {(dataset.storage_config?.files || []).map((file, index) => (
                                                    <Text fontSize="sm" key={index}>
                                                        {file.local}: {file.url}
                                                    </Text>
                                                ))}
                                            </Box>
                                        ) : null}
                                    </Box>
                                </Box>
                            )}
                        </Box>
                        <Box display="flex" flexDirection="column">
                            <Box display="flex">
                                <Heading size="xs">Produced By:</Heading>
                                <Badge
                                    ml="2"
                                    variant="subtle"
                                    colorScheme={appThatProducedDataset?.name ? 'purple' : 'gray'}
                                >
                                    {appThatProducedDataset?.name || 'None'}
                                </Badge>
                            </Box>
                            <Box ref={ref} display="flex" alignItems="center">
                                <Heading size="xs" mr="2">
                                    Created By:
                                </Heading>
                                <AvatarProfileProjectUserChakra
                                    containerRef={ref}
                                    showUsername
                                    userId={dataset?.user_id || ''}
                                />
                            </Box>
                        </Box>
                    </Box>

                    <Tabs variant="enclosed" isFitted>
                        <TabList>
                            <Tab h="50px">Details</Tab>
                            <Tab h="50px">Metadata/Sidecar (JSON)</Tab>
                            <Tab h="50px">Provenance</Tab>
                        </TabList>
                        <TabPanels>
                            <TabPanel px="0">
                                <Box my="2" display="flex" justifyContent="space-between">
                                    <Box w="49%">
                                        <FormControl>
                                            <FormLabel fontSize="sm" mb="1">
                                                Subject
                                            </FormLabel>
                                            <Input
                                                size="sm"
                                                placeContent="subject"
                                                value={updatedDataset.subject || ''}
                                                onChange={(e) => {
                                                    setHasChanges(true);
                                                    setValidState((prevIsValid) => {
                                                        if (prevIsValid.isValid) {
                                                            return {
                                                                isValid: e.target.value !== '',
                                                                message:
                                                                    e.target.value !== ''
                                                                        ? ''
                                                                        : 'Subject should not be empty',
                                                            };
                                                        }
                                                        return prevIsValid;
                                                    });
                                                    setUpdatedDataset((prev) => {
                                                        return {
                                                            ...prev,
                                                            subject: e.target.value,
                                                        };
                                                    });
                                                }}
                                            />
                                        </FormControl>
                                    </Box>
                                    <Box w="49%">
                                        <FormControl>
                                            <FormLabel fontSize="sm" mb="1">
                                                Session
                                            </FormLabel>
                                            <Input
                                                size="sm"
                                                placeholder="session"
                                                value={updatedDataset.session || ''}
                                                onChange={(e) => {
                                                    setHasChanges(true);
                                                    setUpdatedDataset((prev) => {
                                                        return {
                                                            ...prev,
                                                            session: e.target.value,
                                                        };
                                                    });
                                                }}
                                            />
                                        </FormControl>
                                    </Box>
                                </Box>
                                <Box my="2">
                                    <FormControl>
                                        <FormLabel fontSize="sm" mb="1">
                                            Description
                                        </FormLabel>
                                        <Textarea
                                            size="sm"
                                            rows={2}
                                            placeholder="description"
                                            value={updatedDataset.description}
                                            onChange={(e) => {
                                                setHasChanges(true);
                                                setUpdatedDataset((prev) => ({ ...prev, description: e.target.value }));
                                            }}
                                        />
                                    </FormControl>
                                </Box>
                                <Box my="2">
                                    <FormLabel fontSize="sm" mb="1">
                                        Annotations
                                    </FormLabel>
                                    <AutocompleteCreatable
                                        selectedOptions={[]}
                                        noOptionsMessage="No existing annotations"
                                        placeholder="Search for annotations to add, or add a new one if it doesn't exist"
                                        onChange={handleAddTag}
                                        options={tagOptions || []}
                                        size="sm"
                                    />
                                </Box>
                                <Box my="2"></Box>
                            </TabPanel>
                            <TabPanel px="0">
                                <JSONEditor
                                    onValidate={handleJSONValidate}
                                    value={updatedDataset.meta}
                                    onChange={handleJSONChange}
                                />
                            </TabPanel>
                            <TabPanel>
                                <Box width="100%" height="60vh" display="block">
                                    <ReactFlowProvider>
                                        <DatasetModalProvenance dataset={dataset} />
                                    </ReactFlowProvider>
                                </Box>
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                </ModalBody>
                <ModalFooter
                    zIndex={999}
                    backgroundColor="white"
                    position="sticky"
                    bottom="0"
                    display="flex"
                    flexDirection="column"
                >
                    <Box display="flex" justifyContent="flex-end" w="100%" mb="1">
                        <Text color={validState.isValid ? 'muted' : 'error'} fontSize="sm">
                            {hasChanges && validState.isValid ? 'You have unsaved changes' : validState.message}
                        </Text>
                    </Box>
                    <Box display="flex" justifyContent="space-between" w="100%">
                        <Button onClick={handleClose} w="45%" colorScheme="red" size="sm">
                            Close
                        </Button>
                        <Box w="45%">
                            <Button
                                w="100%"
                                isLoading={isPending}
                                onClick={handleSave}
                                colorScheme="primary"
                                size="sm"
                                isDisabled={!hasChanges || !validState.isValid}
                            >
                                Save
                            </Button>
                        </Box>
                    </Box>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default DatasetModal;
