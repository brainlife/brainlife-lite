import {
    Badge,
    Box,
    Card,
    CardBody,
    Heading,
    Icon,
    Text,
    Image,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Button,
    useToast,
    useDisclosure,
} from '@chakra-ui/react';
import { IDandiset } from '@/models/Dandi.model';
import { Database, Calendar, FileText, FolderPlus } from 'lucide-react';
import { ChevronDownIcon, ExternalLinkIcon, DownloadIcon } from '@chakra-ui/icons';
import prettyBytes from 'pretty-bytes';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import dandiLogo from '../img/dandi_logo.svg';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { IProjectDataset } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';

function DANDIPageListItem(dandiset: IDandiset) {
    const { identifier, contact_person, most_recent_published_version, draft_version, created, modified } = dandiset;
    const navigate = useNavigate();
    const toast = useToast();
    const { auth } = useAuth();
    const { isOpen: isCreateProjectOpen, onOpen: onCreateProjectOpen, onClose: onCreateProjectClose } = useDisclosure();

    const handleVisualize = async (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card navigation
        // Navigate to detail page and trigger visualization
        // The detail page will handle the visualization logic
        // The "?visualize=true" query parameter indicates to start visualization
        navigate(`/public-datasets/dandi/${identifier}?visualize=true`);
    };

    const handleCreateProject = (e: React.MouseEvent) => {
        e.stopPropagation();

        // Check if user is authenticated
        if (!auth.jwt || !auth.payload.sub) {
            toast({
                title: 'Authentication Required',
                description: 'Please log in to create a new project',
                status: 'warning',
                duration: 5000,
                isClosable: true,
            });
            return;
        }

        onCreateProjectOpen();
    };

    const handleDownload = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card navigation
        // Navigate to detail page and trigger download modal
        // The detail page will handle the download modal logic
        // The "?download=true" query parameter indicates to open the download modal
        navigate(`/public-datasets/dandi/${identifier}?download=true`);
    };

    const displayVersion = most_recent_published_version || draft_version;

    // Create dataset object for project creation
    // Use the specific dandiset ID to go directly to that dataset
    const projectDataset: IProjectDataset = {
        type: 'dandi',
        id: `dandisets/${identifier}/`, // Go directly to the selected dataset
        metadata: {
            name: displayVersion?.name || `Dataset ${identifier}`,
            description: contact_person,
            originalId: identifier, // Keep the original DANDI identifier for reference
            dandiVersion: displayVersion?.version || 'draft',
        },
    };
    const displayName = displayVersion?.name || `Dataset ${identifier}`;

    const prettyFileSize = useMemo(() => {
        if (!displayVersion?.size) return '';
        const prettyByteResult = prettyBytes(displayVersion.size);
        return ` (${prettyByteResult})`;
    }, [displayVersion?.size]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const isPublished = useMemo(() => {
        return most_recent_published_version && most_recent_published_version.status === 'Valid';
    }, [most_recent_published_version]);

    return (
        <Card borderRadius={0} mb="1">
            <CardBody p="0">
                <Box
                    display="flex"
                    alignItems="center"
                    py="1"
                    px="6"
                    transition="ease-in-out 0.2s"
                    _hover={{
                        bgColor: 'hover',
                        transition: 'ease-in-out 0.2s',
                        cursor: 'pointer',
                    }}
                    onClick={() => {
                        navigate(`/public-datasets/dandi/${identifier}`);
                    }}
                >
                    <Box
                        mr="6"
                        display="flex"
                        justifyContent="center"
                        alignItems="center"
                        minH="5px"
                        minW="50px"
                        borderRadius="50%"
                        bg="gray.100"
                        p="2"
                    >
                        <Image src={dandiLogo} alt="DANDI Logo" maxH="40px" maxW="40px" />
                    </Box>
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Heading color="primary" size="sm" mb="1" display="flex" alignItems="center">
                            {displayName}
                        </Heading>
                        <Text fontSize="xs" color="blue.600" fontWeight="semibold" mb="2">
                            DANDI Dataset {identifier}
                        </Text>
                        <Text fontSize="sm" color="muted" noOfLines={2} mb="1">
                            Contact: {contact_person}
                        </Text>
                        <Box>
                            {isPublished ? (
                                <Badge colorScheme="green">
                                    <Box display="flex" alignItems="center">
                                        <Icon mr="1">
                                            <FileText />
                                        </Icon>
                                        Published
                                    </Box>
                                </Badge>
                            ) : (
                                <Badge colorScheme="orange">
                                    <Box display="flex" alignItems="center">
                                        <Icon mr="1">
                                            <FileText />
                                        </Icon>
                                        Draft
                                    </Box>
                                </Badge>
                            )}
                        </Box>
                    </Box>
                    <Box display="flex" flexDirection="column" color="primary" minWidth="220px" width="220px" ml="2">
                        <Text mt="2" mb="4" display="flex" fontSize="sm">
                            <Database style={{ marginRight: '4px', width: '18px', height: '18px' }} />{' '}
                            {displayVersion?.asset_count || 0} assets
                            {prettyFileSize}
                        </Text>
                        <Text display="flex" fontSize="sm" mb="4">
                            <Calendar style={{ marginRight: '4px', width: '18px', height: '18px' }} /> Created:{' '}
                            {formatDate(created)}
                        </Text>
                        <Text display="flex" fontSize="sm" mb="2">
                            <Calendar style={{ marginRight: '4px', width: '18px', height: '18px' }} /> Modified:{' '}
                            {formatDate(modified)}
                        </Text>

                        {/* Action Button */}
                        <Box mt="2">
                            <Menu>
                                <MenuButton
                                    as={Button}
                                    rightIcon={<ChevronDownIcon />}
                                    variant="outline"
                                    size="sm"
                                    colorScheme="blue"
                                    onClick={(e) => e.stopPropagation()} // Prevent card click
                                >
                                    Actions
                                </MenuButton>
                                <MenuList>
                                    <MenuItem icon={<ExternalLinkIcon />} onClick={handleVisualize}>
                                        Explore Dataset
                                    </MenuItem>
                                    <MenuItem icon={<FolderPlus size={16} />} onClick={handleCreateProject}>
                                        Create Project w/ Dataset
                                    </MenuItem>
                                    <MenuItem icon={<DownloadIcon />} onClick={handleDownload}>
                                        Download Dataset
                                    </MenuItem>
                                </MenuList>
                            </Menu>
                        </Box>
                    </Box>
                </Box>
            </CardBody>

            {/* Project Creation Modal */}
            <CreateProjectModal
                isOpen={isCreateProjectOpen}
                onClose={onCreateProjectClose}
                initialDatasets={[projectDataset]}
            />
        </Card>
    );
}

const MemoizedDANDIPageListItem = memo(DANDIPageListItem);
export default MemoizedDANDIPageListItem;
