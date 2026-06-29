import DatatypeChakra from '@/components/DatatypeChakra';
import DisplayLicenseInfo from '@/components/DisplayLicenseInfo/DisplayLicenseInfo';
import DisplayReadMe from '@/components/Markdown/DisplayReadme';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useGetDataladCollectionById from '@/hooks/useGetDataladCollectionById';
import { Badge, Box, Card, Heading, Icon, Link, Skeleton, Stat, StatLabel, StatNumber, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { PersonStanding, Monitor } from 'lucide-react';
import { useParams } from 'react-router-dom';

function CollectionPageInfo() {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data: currentVersion } = useGetDataladCollectionById(collectionId);
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());

    const datatypes = Object.entries(currentVersion?.stats?.datatypes || {}).map(([key, value]) => {
        return {
            datatype: datatypesMap?.get(key)?.datatype,
            count: value,
        };
    });

    const hasAcknowledgements =
        currentVersion?.dataset_description?.Acknowledgements &&
        currentVersion.dataset_description.Acknowledgements.length >= 1 &&
        currentVersion.dataset_description.Acknowledgements[0].length > 0;
    const hasFunding =
        currentVersion?.dataset_description?.Funding &&
        currentVersion.dataset_description.Funding.length >= 1 &&
        currentVersion.dataset_description.Funding[0].length > 0;

    if (isLoading) {
        return (
            <Box>
                <Skeleton w="100%" h="75vh" />
            </Box>
        );
    }

    return (
        <Box>
            <Box mb="3">
                <Badge fontSize="xs" p="1" px="2" mr="4">
                    <Box display="flex" alignItems="center">
                        {currentVersion?.stats?.subjects || 0} Subjects
                        <Icon fontSize="1.2rem" ml="1">
                            <PersonStanding />
                        </Icon>
                    </Box>
                </Badge>
                <Badge fontSize="xs" p="1" px="2" mr="4">
                    <Box display="flex" alignItems="center">
                        {currentVersion?.stats?.sessions || 0} Sessions
                        <Icon fontSize="1.2rem" ml="1">
                            <Monitor />
                        </Icon>
                    </Box>
                </Badge>
                {currentVersion?.dataset_description?.DatasetDOI && (
                    <Badge
                        fontSize="xs"
                        variant="outline"
                        borderRadius="md"
                        colorScheme="primary"
                        p="1"
                        px="2"
                        as={Link}
                        target="_blank"
                        href={`https://doi.org/${currentVersion?.dataset_description?.DatasetDOI || ''}`}
                        _hover={{ cursor: 'pointer' }}
                    >
                        {currentVersion?.dataset_description?.DatasetDOI || ''}
                    </Badge>
                )}
            </Box>
            <Box display="flex" mt="2" flexWrap="wrap">
                {datatypes.map(({ datatype, count }) => (
                    <Box key={datatype?._id} mr="8" mb="2">
                        <Stat>
                            <StatLabel>
                                <DatatypeChakra
                                    size="md"
                                    validator={!!datatype?.validator}
                                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                                    name={datatype?.name || ''}
                                    datatypeTags={[]}
                                />
                            </StatLabel>
                            <StatNumber fontSize="md" color="muted">
                                {count}
                            </StatNumber>
                        </Stat>
                    </Box>
                ))}
            </Box>
            <Box mt="2">
                <Heading size="md" mb="2" color="primary.400">
                    ReadMe
                </Heading>
                <Card variant="outline">
                    <DisplayReadMe readmeText={currentVersion?.README || ''} />
                </Card>
            </Box>
            <Box mt="2">
                <Heading size="md" mb="2" color="primary.400">
                    License
                </Heading>
                <DisplayLicenseInfo licenseId={currentVersion?.dataset_description?.License} />
            </Box>
            <Box mt="2">
                <Heading size="md" mb="2" color="primary.400">
                    Acknowledgements
                </Heading>
                {(currentVersion?.dataset_description?.Acknowledgements || []).map((acknowledgement, index) => (
                    <Text key={index} color="muted">
                        {acknowledgement}
                    </Text>
                ))}
                {!hasAcknowledgements && <Text color="warning">No acknowledgements</Text>}
            </Box>
            <Box mt="2">
                <Heading size="md" mb="2" color="primary.400">
                    Funding
                </Heading>
                {(currentVersion?.dataset_description?.Funding || []).map((funding, index) => (
                    <Text key={index} color="muted">
                        {funding}
                    </Text>
                ))}
                {!hasFunding && <Text color="warning">No funding</Text>}
            </Box>
        </Box>
    );
}

export default CollectionPageInfo;
