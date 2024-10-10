import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import { IDataset } from '@/models/Dataset.model';
import { datatypesAreCompatible } from '@/utils/Datatype.helpers';
import {
    Badge,
    Box,
    Card,
    Icon,
    Skeleton,
    Table,
    TableContainer,
    Tbody,
    Td,
    Text,
    Th,
    Thead,
    Tooltip,
    Tr,
} from '@chakra-ui/react';
import { AlertCircle, CheckCircle, CircleSlash } from 'lucide-react';
import { useMemo } from 'react';
import Datatype from './Datatype';

function FilteredSubjectSessionsPreviewTable({
    projectId,
    input,
}: {
    projectId: string;
    input: { datatypeId: string; datatypeTags: string[] };
    datatypeTagFilters: string[];
    tagFilters: string[];
}) {
    const { data: datasets, isLoading, isError } = useGetDatasetForProject(projectId, undefined);

    const { subjectSessionCases } = useMemo(() => {
        if (!datasets) return { subjectSessionCases: [] };
        const map = new Map<string, IDataset[]>();
        // first pass: extract unique subject/session groups and columns
        datasets.datasets.forEach((dataset) => {
            if (!dataset.meta?.subject && !dataset.meta?.session) return;

            const datasetDatatypeId = dataset.datatype?._id || '';
            const datasetDatatypeTags = dataset.datatype_tags || [];
            const datasetDatatypeObj = {
                datatypeId: datasetDatatypeId,
                datatypeTags: datasetDatatypeTags,
            };

            const sessionString = dataset.meta.session ? `/${dataset.meta.session}` : '';
            const subjectSession = `${dataset.meta.subject || ''}${sessionString}`;
            if (!datatypesAreCompatible(input, datasetDatatypeObj, false)) {
                if (map.get(subjectSession) === undefined) {
                    map.set(subjectSession, []);
                }
                return;
            }

            const candidates = map.get(subjectSession);
            if (candidates === undefined) {
                map.set(subjectSession, [dataset]);
            } else {
                map.set(subjectSession, [...candidates, dataset]);
            }
        });

        return {
            subjectSessionCases: Array.from(map).map(([subjectSession, candidates]) => ({
                subjectSession: subjectSession,
                candidates,
            })),
        };
    }, [datasets, input]);

    if (isError) {
        return (
            <Text color="error" size="sm">
                There was an error
            </Text>
        );
    }

    if (isLoading) {
        return <Skeleton h="100%" w="100%" />;
    }

    if (subjectSessionCases.length === 0) {
        return (
            <Box display="flex" justifyContent="center">
                <Text color="warning">Your project does not contain any data that matches this datatype</Text>
            </Box>
        );
    }

    return (
        <Card p="6" pr="0" variant="outline" h="100%" flex="1 1 0" overflowY="auto">
            <TableContainer h="100%" overflowY="auto" pr="6">
                <Table size="sm">
                    <Thead>
                        <Tr>
                            <Th>Status</Th>
                            <Th>Subject / Session</Th>
                            <Th>Compatible Data</Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        {subjectSessionCases.map(({ subjectSession, candidates }, index) => (
                            <Tr key={index}>
                                <Td pl="4">
                                    {candidates.length === 0 ? (
                                        <Tooltip
                                            placement="top"
                                            label={`${subjectSession} does not have any compatible data for this input`}
                                        >
                                            <Icon fontSize="1.4rem" color="warning">
                                                <CircleSlash />
                                            </Icon>
                                        </Tooltip>
                                    ) : candidates.length === 1 ? (
                                        <Tooltip placement="top" label="Ready for processing">
                                            <Icon fontSize="1.4rem" color="success">
                                                <CheckCircle />
                                            </Icon>
                                        </Tooltip>
                                    ) : (
                                        <Tooltip
                                            placement="top"
                                            label={`${subjectSession} has ${candidates.length} candidates for this input. Add some filters to reduce the number of candidates.`}
                                        >
                                            <Icon fontSize="1.4rem" color="error">
                                                <AlertCircle />
                                            </Icon>
                                        </Tooltip>
                                    )}
                                </Td>
                                <Td>{subjectSession}</Td>
                                <Td>
                                    {candidates.length === 0 && (
                                        <Text color="warning" fontSize="xs">
                                            No compatible data found
                                        </Text>
                                    )}
                                    <Box>
                                        {candidates.map((candidate) => (
                                            <Box key={candidate._id} display="flex" alignItems="center">
                                                <Datatype
                                                    skipped={true}
                                                    name={candidate.datatype?.name || ''}
                                                    datatypeTags={candidate.datatype_tags || []}
                                                    supportsJupyterNotebook={candidate.datatype?.groupAnalysis || false}
                                                />
                                                {candidate.tags?.map((tag) => (
                                                    <Badge
                                                        variant="outline"
                                                        m="1px"
                                                        fontSize="10px"
                                                        lineHeight="normal"
                                                        marginTop="3px"
                                                        key={tag}
                                                        px="4px"
                                                        whiteSpace="break-spaces"
                                                        overflowWrap="anywhere"
                                                    >
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </Box>
                                        ))}
                                    </Box>
                                </Td>
                            </Tr>
                        ))}
                    </Tbody>
                </Table>
            </TableContainer>
        </Card>
    );
}

export default FilteredSubjectSessionsPreviewTable;
