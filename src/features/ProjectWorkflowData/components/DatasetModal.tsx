import { IAutocompleteBaseOption } from '@/components/Autocomplete/Autocomplete.types';
import AutocompleteCreatable from '@/components/Autocomplete/AutocompleteCreatable';
import Datatype from '@/components/Datatype';
import DeletableDatasetTag from '@/components/DeletableDatasetTag';
import ExpandableText from '@/components/ExpandableText';
import TaskDataArchiveStatus, { EDatasetStatus } from '@/components/TaskDataArchiveStatus';
import useGetDatasetTagsInProjectByProjectId from '@/hooks/useGetAllDatasetTagsInProjectByProjectId';
import useGetDatasetById from '@/hooks/useGetDatasetById';
import useGetResourcesByIds from '@/hooks/useGetResourcesByIds';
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
import { useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import prettyBytes from 'pretty-bytes';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import JSONEditor from '@/components/JSONEditor';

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
    const [updatedDataset, setUpdatedDataset] = useState<{
        datatypeTags: string[];
        subject: string;
        session: string;
        description: string;
        tags: string[];
        meta: string;
    }>({
        datatypeTags: [],
        subject: '',
        session: '',
        description: '',
        tags: [],
        meta: '',
    });
    const ref = useRef(null);
    const [isValid, setIsValid] = useState(true);

    useMemo(() => {
        if (!dataset) return;

        setUpdatedDataset({
            datatypeTags: dataset.datatype_tags || [],
            description: dataset.desc || '',
            tags: dataset.tags || [],
            meta: JSON.stringify(dataset.meta, null, 4),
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

    const tagOptions = (tags || []).map((tag) => ({
        label: tag,
        value: tag,
    }));

    if (isLoading || getResourceIsLoading) {
        return (
            <Modal isOpen={isOpen} onClose={onClose}>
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

    const handleSave = () => {
        let parsedMeta;
        try {
            parsedMeta = JSON.parse(updatedDataset.meta);
        } catch (error) {
            toast({
                title: 'Invalid Metadata!',
                position: 'top-right',
                status: 'error',
                isClosable: true,
            });
            return;
        }
        mutate(
            {
                _id: dataset?._id,
                meta: parsedMeta,
                tags: updatedDataset.tags,
            },
            {
                onSuccess: () => {},
                onError: () => {},
            }
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalOverlay />
            <ModalContent minW="60vw">
                <ModalHeader pr="12">
                    <Box display="flex" alignItems="center" mb="1" flexWrap="wrap">
                        <Datatype
                            size="lg"
                            name={dataset?.datatype?.name || ''}
                            datatypeTags={dataset?.datatype_tags || []}
                            supportsJupyterNotebook={dataset?.datatype?.groupAnalysis || false}
                            validator={!!dataset?.datatype?.validator}
                            tags={[]}
                        />
                        {updatedDataset.tags.map((tag) => (
                            <DeletableDatasetTag
                                key={tag}
                                tagProps={{ fontSize: 'xs', mx: '5px' }}
                                tagCloseButtonProps={{
                                    onClick: () => {
                                        setHasChanges(true);
                                        setUpdatedDataset((prev) => ({
                                            ...prev,
                                            tags: prev.tags.filter((t) => t !== tag),
                                        }));
                                    },
                                }}
                            >
                                {tag}
                            </DeletableDatasetTag>
                        ))}
                    </Box>

                    <ExpandableText
                        textProps={{ color: 'gray.400', fontSize: 'sm' }}
                        showMoreColor="secondary.200"
                        text={dataset?.desc || ''}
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
                            {dataset?.status === EDatasetStatus.STORED && (
                                <Box display="flex" alignItems="center">
                                    <Heading size="xs">Storage:</Heading>
                                    <Text ml="2" fontSize="sm" color="muted">
                                        {dataset?.storage}
                                        {dataset.storage_config?.path && <> ({dataset.storage_config?.path})</>}
                                        {dataset.size && <> ({prettyBytes(dataset?.size || 0)})</>}
                                    </Text>
                                    {dataset?.storage === 'copy' ? (
                                        <Text fontSize="sm">
                                            This dataset is a copy from {dataset?.storage_config?.project || ''}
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
                            )}
                        </Box>
                        <Box display="flex" flexDirection="column">
                            <Box>
                                {resource?.resources[0].name && (
                                    <Box display="flex" mb="1">
                                        <Heading size="xs">Resource Used:</Heading>
                                        <Badge ml="2" variant="outline">
                                            {resource?.resources[0].name || ''}
                                        </Badge>
                                    </Box>
                                )}
                            </Box>
                            <Box ref={ref} display="flex" alignItems="center" height="40px">
                                <Heading size="xs">Stored by:</Heading>
                                <AvatarProfileProjectUser
                                    containerRef={ref}
                                    showUsername={false}
                                    userId={dataset?.user_id || ''}
                                />
                            </Box>
                        </Box>
                    </Box>

                    <Tabs variant="enclosed" isFitted>
                        <TabList>
                            <Tab h="40px">Details</Tab>
                            <Tab h="40px">Provenance</Tab>
                            <Tab h="40px">Metadata</Tab>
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
                                                value={updatedDataset?.meta?.subject || ''}
                                                onChange={(e) => {
                                                    setHasChanges(true);
                                                    setUpdatedDataset((prev) => ({ ...prev, subject: e.target.value }));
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
                                                value={updatedDataset.session}
                                                onChange={(e) => {
                                                    setHasChanges(true);
                                                    setUpdatedDataset((prev) => ({ ...prev, session: e.target.value }));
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
                                        Tags
                                    </FormLabel>
                                    <AutocompleteCreatable
                                        selectedOptions={[]}
                                        noOptionsMessage="No existing tags"
                                        placeholder="Search for tags, or create a new one if it doesn't exist"
                                        onChange={handleAddTag}
                                        options={tagOptions || []}
                                        size="sm"
                                    />
                                </Box>
                                <Box my="2"></Box>
                            </TabPanel>
                            <TabPanel>
                                <Text color="warning">Not yet implemented</Text>
                            </TabPanel>
                            <TabPanel px="0">
                                <JSONEditor
                                    onValidate={(isValid) => {
                                        setIsValid(isValid);
                                    }}
                                    value={updatedDataset.meta}
                                    onChange={(val) => {
                                        if (!val) return;
                                        setHasChanges(true);
                                        setUpdatedDataset((prev) => ({ ...prev, meta: val }));
                                    }}
                                />
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                </ModalBody>
                <ModalFooter display="flex" justifyContent="space-between">
                    <Button onClick={onClose} w="45%" colorScheme="red" size="sm">
                        Close
                    </Button>
                    <Button
                        onClick={handleSave}
                        w="45%"
                        colorScheme="primary"
                        size="sm"
                        isDisabled={!hasChanges || !isValid}
                    >
                        Save
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default DatasetModal;
