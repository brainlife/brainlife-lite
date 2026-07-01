import { IBossDBCollection } from '@/models/BossDB.model';
import {
    Badge,
    Box,
    Card,
    CardBody,
    Text,
    Avatar,
    HStack,
    VStack,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Button,
    useToast,
    useDisclosure,
} from '@chakra-ui/react';
import { Link as ChakraLink } from '@chakra-ui/react';
import { Link as ReactRouterLink } from 'react-router-dom';
import { memo } from 'react';
import { ChevronDownIcon, ExternalLinkIcon, DownloadIcon } from '@chakra-ui/icons';
import { FolderPlus } from 'lucide-react';
import { CreateProjectModal } from '@/components/CreateProjectModal';
import { IProjectDataset } from '@/models/Project.model';
import { useAuth } from '@/contexts/AuthContext';

interface BossDBPageListItemProps extends IBossDBCollection {}

function BossDBPageListItem(props: BossDBPageListItemProps) {
    const {
        id,
        name,
        public: isPublic,
        date,
        hero,
        species,
        blurb,
        tags,
        publications,
        dataTypes,
        status,
        links,
    } = props;
    const toast = useToast();
    const { auth } = useAuth();
    const { isOpen: isCreateProjectOpen, onOpen: onCreateProjectOpen, onClose: onCreateProjectClose } = useDisclosure();

    // Create dataset object for project creation
    // For now, start at bucket root and let user navigate to their dataset
    const projectDataset: IProjectDataset = {
        type: 'bossdb',
        id: '', // Empty string means start at bucket root
        metadata: {
            name,
            description: blurb,
            species,
            dataTypes,
            publications,
            originalId: id.toString(), // Keep original ID for reference
        },
    };

    const handleVisualize = () => {
        // Find Neuroglancer link in the dataset's links
        const neuroglancerLink = links?.find((link) => link.name.toLowerCase().includes('neuroglancer'));

        if (neuroglancerLink && neuroglancerLink.url) {
            // Open Neuroglancer link in new tab
            window.open(neuroglancerLink.url, '_blank');
            toast({
                title: 'Opening Neuroglancer',
                description: `Opening ${name} in Neuroglancer viewer`,
                status: 'success',
                duration: 3000,
                isClosable: true,
            });
        } else {
            // No Neuroglancer link found
            toast({
                title: 'Neuroglancer Not Available',
                description: `No Neuroglancer link found for ${name}`,
                status: 'warning',
                duration: 3000,
                isClosable: true,
            });
        }
    };
    const handleProjectCreation = (e: React.MouseEvent) => {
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

    const handleDownload = () => {
        toast({
            title: 'Download Dataset',
            description: `Preparing download for ${name} (placeholder)`,
            status: 'info',
            duration: 3000,
            isClosable: true,
        });
        // TODO: Integrate with download service
    };

    return (
        <Card borderRadius={0} mb="1" _hover={{ bg: 'gray.50' }}>
            <CardBody p="0">
                <Box display="flex" alignItems="center" py="3" px="6">
                    {/* Hero/Avatar Section */}
                    <Box mr="4" display="flex" justifyContent="center" alignItems="center" minH="100px" minW="100px">
                        {hero ? <Avatar src={hero} size="xl" name={name} /> : <Avatar size="xl" name={name} />}
                    </Box>

                    {/* Main Content Section */}
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <ChakraLink
                            as={ReactRouterLink}
                            to={`/public-datasets/bossdb/${id}`}
                            fontWeight="bold"
                            fontSize="lg"
                            color="blue.600"
                            _hover={{ textDecoration: 'underline' }}
                            mb="1"
                        >
                            {name}
                        </ChakraLink>

                        <Text fontSize="sm" color="gray.600" mb="2" noOfLines={2}>
                            {blurb}
                        </Text>

                        <HStack spacing="2" flexWrap="wrap">
                            <Badge colorScheme={isPublic ? 'green' : 'orange'} size="sm">
                                {isPublic ? 'Public' : 'Private'}
                            </Badge>

                            {species.length > 0 && (
                                <Badge colorScheme="blue" size="sm">
                                    {species.map((s) => (typeof s === 'string' ? s : JSON.stringify(s))).join(', ')}
                                </Badge>
                            )}

                            {tags.slice(0, 2).map((tag, index) => (
                                <Badge key={index} colorScheme="purple" size="sm">
                                    {typeof tag === 'string' ? tag : JSON.stringify(tag)}
                                </Badge>
                            ))}

                            {tags.length > 2 && (
                                <Badge colorScheme="gray" size="sm">
                                    +{tags.length - 2} more
                                </Badge>
                            )}
                        </HStack>
                    </Box>

                    {/* Meta Information Section */}
                    <VStack align="flex-end" spacing="1" minWidth="220px" width="220px" ml="4">
                        <Text fontSize="xs" color="gray.600">
                            Created: {new Date(date).toLocaleDateString()}
                        </Text>

                        {publications.length > 0 && (
                            <Text fontSize="xs" color="gray.600">
                                {publications.length} publication{publications.length > 1 ? 's' : ''}
                            </Text>
                        )}

                        {dataTypes.length > 0 && (
                            <Text fontSize="xs" color="gray.600">
                                {dataTypes.length} data type{dataTypes.length > 1 ? 's' : ''}
                            </Text>
                        )}

                        {status && (
                            <Text fontSize="xs" color="gray.600">
                                Status: {status}
                            </Text>
                        )}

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
                                        Visualize in Neuroglancer
                                    </MenuItem>
                                    <MenuItem icon={<FolderPlus size={16} />} onClick={handleProjectCreation}>
                                        Create Project w/ Dataset
                                    </MenuItem>
                                    <MenuItem icon={<DownloadIcon />} onClick={handleDownload}>
                                        Download Dataset
                                    </MenuItem>
                                </MenuList>
                            </Menu>
                        </Box>
                    </VStack>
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

const BossDBPageListItemMemo = memo(BossDBPageListItem);
export default BossDBPageListItemMemo;
