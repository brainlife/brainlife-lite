import { useState } from 'react';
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
} from '@chakra-ui/react';
import { useCreateProjectWithDatasets, CreateProjectWithDatasetsParams } from '@/hooks/useProject';
import { IProjectDataset, ICreateGroupRequest } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';
import { externalDatasetsManager } from '@/utils/externalDatasets';

interface CreateProjectModalProps {
    isOpen: boolean;
    onClose: () => void;
    initialDatasets?: IProjectDataset[];
}

export function CreateProjectModal({ isOpen, onClose, initialDatasets = [] }: CreateProjectModalProps) {
    const [projectName, setProjectName] = useState('');
    const [projectDesc, setProjectDesc] = useState('');
    const [projectAccess, setProjectAccess] = useState<'public' | 'private'>('private');
    const [datasets] = useState<IProjectDataset[]>(initialDatasets);

    const { auth } = useAuth();
    const navigate = useNavigate();
    const createProjectMutation = useCreateProjectWithDatasets();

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
            datasets,
            createGroupIfNeeded,
        };

        createProjectMutation.mutate(params, {
            onSuccess: (newProject) => {
                // Store external datasets in local storage since the backend doesn't support them yet
                if (datasets && datasets.length > 0) {
                    externalDatasetsManager.setProjectDatasets(newProject._id, datasets);
                }

                onClose();
                // Reset form
                setProjectName('');
                setProjectDesc('');
                setProjectAccess('private');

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
