import { IBossDBCollection } from '@/models/BossDB.model';
import {
    Badge,
    Box,
    Card,
    CardBody,
    Heading,
    Icon,
    Text,
    Avatar,
    HStack,
    Menu,
    MenuButton,
    MenuList,
    MenuItem,
    Button,
    useToast,
    useDisclosure,
} from '@chakra-ui/react';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDownIcon, ExternalLinkIcon, DownloadIcon } from '@chakra-ui/icons';
import { FolderPlus, Calendar, Database, FileText } from 'lucide-react';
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
        links,
    } = props;
    const toast = useToast();
    const navigate = useNavigate();
    const { auth } = useAuth();
    const { isOpen: isCreateProjectOpen, onOpen: onCreateProjectOpen, onClose: onCreateProjectClose } = useDisclosure();

    // Flatten species and tags into unified metadata items
    const metadataItems = useMemo(() => {
        const items: { label: string; type: 'species' | 'tag' }[] = [];

        species.forEach((s) => {
            const label = typeof s === 'string' ? s : JSON.stringify(s);
            if (label && !items.some((i) => i.label.toLowerCase() === label.toLowerCase())) {
                items.push({ label, type: 'species' });
            }
        });

        tags.forEach((t) => {
            const label = typeof t === 'string' ? t : JSON.stringify(t);
            if (label && !items.some((i) => i.label.toLowerCase() === label.toLowerCase())) {
                items.push({ label, type: 'tag' });
            }
        });

        return items;
    }, [species, tags]);

    // Show Public/Private + 1 metadata item = 2 badges total before +N more
    const displayedMetadata = metadataItems.slice(0, 1);
    const remainingCount = metadataItems.length - displayedMetadata.length;

    // Create dataset object for project creation
    const projectDataset: IProjectDataset = {
        type: 'bossdb',
        id: '', // Empty string means start at bucket root
        metadata: {
            name,
            description: blurb,
            species,
            dataTypes,
            publications,
            originalId: id.toString(),
        },
    };

    const handleVisualize = () => {
        const neuroglancerLink = links?.find((link) => link.name.toLowerCase().includes('neuroglancer'));

        if (neuroglancerLink && neuroglancerLink.url) {
            window.open(neuroglancerLink.url, '_blank');
            toast({
                title: 'Opening Neuroglancer',
                description: `Opening ${name} in Neuroglancer viewer`,
                status: 'success',
                duration: 3000,
                isClosable: true,
            });
        } else {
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
    };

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
                        navigate(`/public-datasets/bossdb/${id}`);
                    }}
                >
                    {/* Hero/Avatar Section */}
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
                        {hero ? (
                            <Avatar src={hero} size="md" name={name} />
                        ) : (
                            <Avatar size="md" name={name} bg="blue.500" color="white" />
                        )}
                    </Box>

                    {/* Main Content Section */}
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Heading color="primary" size="sm" mb="1" display="flex" alignItems="center">
                            {name}
                        </Heading>
                        <Text fontSize="xs" color="blue.600" fontWeight="semibold" mb="2">
                            BossDB Collection {id}
                        </Text>
                        <Text fontSize="sm" color="muted" noOfLines={2} mb="2">
                            {blurb}
                        </Text>

                        <HStack spacing="2" flexWrap="wrap">
                            {isPublic ? (
                                <Badge colorScheme="green">
                                    <Box display="flex" alignItems="center">
                                        <Icon mr="1">
                                            <FileText />
                                        </Icon>
                                        Public
                                    </Box>
                                </Badge>
                            ) : (
                                <Badge colorScheme="orange">
                                    <Box display="flex" alignItems="center">
                                        <Icon mr="1">
                                            <FileText />
                                        </Icon>
                                        Private
                                    </Box>
                                </Badge>
                            )}

                            {displayedMetadata.map((item, index) => (
                                <Badge
                                    key={index}
                                    colorScheme={item.type === 'species' ? 'blue' : 'purple'}
                                    size="sm"
                                >
                                    {item.label}
                                </Badge>
                            ))}

                            {remainingCount > 0 && (
                                <Badge colorScheme="gray" size="sm">
                                    +{remainingCount} more
                                </Badge>
                            )}
                        </HStack>
                    </Box>

                    {/* Meta Information & Actions Section */}
                    <Box
                        display="flex"
                        flexDirection="column"
                        color="primary"
                        minWidth="220px"
                        width="220px"
                        ml="2"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Text mt="2" mb="2" display="flex" fontSize="sm">
                            <Calendar style={{ marginRight: '4px', width: '18px', height: '18px' }} /> Created:{' '}
                            {new Date(date).toLocaleDateString()}
                        </Text>

                        {publications.length > 0 && (
                            <Text display="flex" fontSize="sm" mb="2">
                                <FileText style={{ marginRight: '4px', width: '18px', height: '18px' }} />{' '}
                                {publications.length} publication{publications.length > 1 ? 's' : ''}
                            </Text>
                        )}

                        {dataTypes.length > 0 && (
                            <Text display="flex" fontSize="sm" mb="2">
                                <Database style={{ marginRight: '4px', width: '18px', height: '18px' }} />{' '}
                                {dataTypes.length} data type{dataTypes.length > 1 ? 's' : ''}
                            </Text>
                        )}

                        {/* Action Button */}
                        <Box mt="1">
                            <Menu>
                                <MenuButton
                                    as={Button}
                                    rightIcon={<ChevronDownIcon />}
                                    variant="outline"
                                    size="sm"
                                    colorScheme="blue"
                                    onClick={(e) => e.stopPropagation()}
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

const BossDBPageListItemMemo = memo(BossDBPageListItem);
export default BossDBPageListItemMemo;
