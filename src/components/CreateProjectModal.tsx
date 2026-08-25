import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Modal,
    ModalOverlay,
    ModalContent,
    ModalHeader,
    ModalFooter,
    ModalBody,
    ModalCloseButton,
    Button,
    FormControl,
    FormLabel,
    Input,
    Textarea,
    Select,
    VStack,
    HStack,
    Text,
    Box,
    Badge,
    Divider,
    Alert,
    AlertIcon,
    Skeleton,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useCreateProjectWithDatasets, CreateProjectWithDatasetsParams } from '@/hooks/useCreateProjectWithDatasets';
import { IProject, IProjectDataset, ICreateGroupRequest } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';
import { externalDatasetsManager } from '@/utils/externalDatasets';
import { dandiQueries } from '@/hooks/DandiQueries';
import prettyBytes from 'pretty-bytes';

interface CreateProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialDatasets?: IProjectDataset[];
    onCreated?: (project: IProject, datasets: IProjectDataset[]) => void | Promise<void>;
    lockDatasetVersions?: boolean;
}

export function CreateProjectModal({
    isOpen,
    onClose,
    initialDatasets = [],
    onCreated,
    lockDatasetVersions = false,
}: CreateProjectModalProps) {
    const [projectName, setProjectName] = useState('');
    const [projectDesc, setProjectDesc] = useState('');
    const [projectAccess, setProjectAccess] = useState<'public' | 'private'>('private');
    const datasets = initialDatasets;
    const [selectedVersions, setSelectedVersions] = useState<Record<string, string>>({});

    const { auth } = useAuth();
    const navigate = useNavigate();
    const createProjectMutation = useCreateProjectWithDatasets();

    // Find DANDI datasets that need version selection
    const dandiDataset = useMemo(() => datasets.find((d) => d.type === 'dandi'), [datasets]);
    const dandiIdentifier = dandiDataset?.metadata?.originalId;

    // Fetch available versions for the DANDI dataset
    const { data: versionsData, isLoading: isLoadingVersions } = useQuery({
        ...dandiQueries.versions(dandiIdentifier || ''),
        enabled: !!dandiIdentifier && isOpen,
    });

    // Build the final datasets with the user-selected version applied
    const finalDatasets = useMemo(() => {
        return datasets.map((dataset) => {
            if (dataset.type === 'dandi' && dataset.metadata?.originalId) {
                const chosenVersion = selectedVersions[dataset.metadata.originalId];
                if (chosenVersion) {
                    return {
                        ...dataset,
                        metadata: {
                            ...dataset.metadata,
                            dandiVersion: chosenVersion,
                        },
                    };
                }
            }
            return dataset;
        });
    }, [datasets, selectedVersions]);

    const handleSubmit = async () => {
        if (!projectName.trim() || !projectDesc.trim()) {
            return;
        }

        const userSub = auth.payload.sub;
        if (!userSub) {
            throw new Error('User not authenticated');
        }

        const createGroupIfNeeded: ICreateGroupRequest = {
            admins: [userSub], // Current user is admin
            members: [userSub], // Current user is also a member
        };

        const params: CreateProjectWithDatasetsParams = {
            projectData: {
                name: projectName.trim(),
                desc: projectDesc.trim(),
                access: projectAccess,
                group_id: 0, // Will be set after group creation
            },
            datasets: finalDatasets,
            createGroupIfNeeded,
        };

        createProjectMutation.mutate(params, {
            onSuccess: async (newProject) => {
                // Store external datasets in local storage since the backend doesn't support them yet
                if (finalDatasets && finalDatasets.length > 0) {
                    externalDatasetsManager.setProjectDatasets(newProject._id, finalDatasets);
                }

                onClose();
                // Reset form
                setProjectName('');
                setProjectDesc('');
                setProjectAccess('private');

                await onCreated?.(newProject, finalDatasets);

                // Navigate to the project's data tab
                navigate(`/projects/${newProject._id}/data`);
            },
        });
    };

    const canSubmit = () => {
        return projectName.trim() && projectDesc.trim();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} size="lg">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader>Create New Project</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <VStack spacing={4} align="stretch">
                        {/* Project Basic Info */}
                        <FormControl isRequired>
                            <FormLabel>Project Name</FormLabel>
                            <Input
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                placeholder="Enter project name"
                            />
                        </FormControl>

                        <FormControl isRequired>
                            <FormLabel>Description</FormLabel>
                            <Textarea
                                value={projectDesc}
                                onChange={(e) => setProjectDesc(e.target.value)}
                                placeholder="Enter project description"
                                rows={3}
                            />
                        </FormControl>

                        <FormControl>
                            <FormLabel>Access Level</FormLabel>
                            <Select
                                value={projectAccess}
                                onChange={(e) => setProjectAccess(e.target.value as 'public' | 'private')}
                            >
                                <option value="private">Private</option>
                                <option value="public">Public</option>
                            </Select>
                        </FormControl>

                        {/* Datasets Info */}
                        {datasets.length > 0 && (
                            <>
                                <Divider />
                                <Box>
                                    <Text fontWeight="medium" mb={3}>
                                        Selected Datasets ({datasets.length})
                                    </Text>
                                    <VStack align="stretch" spacing={2}>
                                        {datasets.map((dataset) => (
                                            <Box
                                                key={`${dataset.type}-${dataset.id}`}
                                                p={3}
                                                borderWidth="1px"
                                                borderRadius="md"
                                                bg="gray.50"
                                            >
                                                <HStack justify="space-between" align="start">
                                                    <VStack align="start" spacing={1} flex={1}>
                                                        <HStack>
                                                            <Badge
                                                                colorScheme={
                                                                    dataset.type === 'dandi' ? 'blue' : 'purple'
                                                                }
                                                                variant="solid"
                                                            >
                                                                {dataset.type.toUpperCase()}
                                                            </Badge>
                                                            <Text fontWeight="medium" fontSize="sm">
                                                                {dataset.metadata.name || dataset.id}
                                                            </Text>
                                                        </HStack>
                                                        {dataset.metadata.description && (
                                                            <Text fontSize="xs" color="gray.600" noOfLines={2}>
                                                                {dataset.metadata.description}
                                                            </Text>
                                                        )}

                                                        {/* Version selector for DANDI datasets */}
                                                        {dataset.type === 'dandi' && dataset.metadata?.originalId && (
                                                            <FormControl mt={2}>
                                                                <FormLabel fontSize="xs" mb={1}>
                                                                    Version
                                                                </FormLabel>
                                                                {isLoadingVersions ? (
                                                                    <Skeleton height="32px" borderRadius="md" />
                                                                ) : (
                                                                    <Select
                                                                        size="sm"
                                                                        isDisabled={lockDatasetVersions}
                                                                        value={
                                                                            selectedVersions[
                                                                                dataset.metadata.originalId
                                                                            ] ||
                                                                            dataset.metadata.dandiVersion ||
                                                                            'draft'
                                                                        }
                                                                        onChange={(e) =>
                                                                            setSelectedVersions((prev) => ({
                                                                                ...prev,
                                                                                [dataset.metadata.originalId]:
                                                                                    e.target.value,
                                                                            }))
                                                                        }
                                                                    >
                                                                        {versionsData?.results?.map((v) => (
                                                                            <option key={v.version} value={v.version}>
                                                                                {v.version === 'draft'
                                                                                    ? `Draft (${v.asset_count} assets, ${prettyBytes(v.size)})`
                                                                                    : `${v.version}${v.status === 'Valid' ? ' (Published)' : ''} — ${v.asset_count} assets, ${prettyBytes(v.size)}`}
                                                                            </option>
                                                                        ))}
                                                                    </Select>
                                                                )}
                                                            </FormControl>
                                                        )}
                                                    </VStack>
                                                </HStack>
                                            </Box>
                                        ))}
                                    </VStack>
                                </Box>
                            </>
                        )}

                        {datasets.length === 0 && (
                            <Alert status="info" size="sm">
                                <AlertIcon />
                                <Text fontSize="sm">
                                    This project will be created without datasets. You can add datasets later.
                                </Text>
                            </Alert>
                        )}
                    </VStack>
                </ModalBody>

                <ModalFooter>
                    <Button variant="ghost" mr={3} onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        colorScheme="blue"
                        onClick={handleSubmit}
                        isLoading={createProjectMutation.isPending}
                        loadingText="Creating..."
                        isDisabled={!canSubmit()}
                    >
                        Create Project
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}
