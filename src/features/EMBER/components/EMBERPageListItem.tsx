import { Badge, Box, Button, Card, CardBody, Heading, Icon, Text, Image } from '@chakra-ui/react';
import { IEmberDataset } from '@/models/Ember.model';
import { Database, Calendar, FileText } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import emberLogo from '../img/ember-logo-BRFrWvat.png';

function EMBERPageListItem(dataset: IEmberDataset) {
    const { identifier, contact_person, most_recent_published_version, draft_version, created, modified } = dataset;
    const navigate = useNavigate();

    const displayVersion = most_recent_published_version || draft_version;
    const displayName = displayVersion?.name || `EMBER Dataset ${identifier}`;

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
                        navigate(`/public-datasets/ember/${identifier}`);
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
                        <Image src={emberLogo} alt="EMBER Logo" maxH="40px" maxW="40px" />
                    </Box>
                    <Box flexGrow={1} display="flex" justifyContent="center" flexDirection="column">
                        <Heading color="primary" size="sm" mb="1" display="flex" alignItems="center">
                            {displayName}
                        </Heading>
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
                        <Button
                            mt="2"
                            size="sm"
                            variant="outline"
                            colorScheme="blue"
                            onClick={(event) => {
                                event.stopPropagation();
                                navigate(`/public-datasets/ember/${identifier}`);
                            }}
                        >
                            Explore Dataset
                        </Button>
                    </Box>
                </Box>
            </CardBody>
        </Card>
    );
}

const MemoizedEMBERPageListItem = memo(EMBERPageListItem);
export default MemoizedEMBERPageListItem;
