import { Badge, Box, Card, CardBody, Heading, Icon, Text, Image } from '@chakra-ui/react';
import { IDandiset } from '@/models/Dandi.model';
import { Database, Calendar, FileText } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import dandiLogo from '../img/dandi_logo.svg';

function DANDIPageListItem(dandiset: IDandiset) {
    const { identifier, contact_person, most_recent_published_version, draft_version, created, modified } = dandiset;
    const navigate = useNavigate();
    const displayVersion = most_recent_published_version || draft_version;
    const displayName = displayVersion?.name || `Dataset ${identifier}`;

    const prettyFileSize = useMemo(() => {
        if (!displayVersion?.size) return '';
        return ` (${prettyBytes(displayVersion.size)})`;
    }, [displayVersion?.size]);

    const isPublished = Boolean(most_recent_published_version && most_recent_published_version.status === 'Valid');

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
                            {new Date(created).toLocaleDateString()}
                        </Text>
                        <Text display="flex" fontSize="sm" mb="2">
                            <Calendar style={{ marginRight: '4px', width: '18px', height: '18px' }} /> Modified:{' '}
                            {new Date(modified).toLocaleDateString()}
                        </Text>
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

const MemoizedDANDIPageListItem = memo(DANDIPageListItem);
export default MemoizedDANDIPageListItem;
