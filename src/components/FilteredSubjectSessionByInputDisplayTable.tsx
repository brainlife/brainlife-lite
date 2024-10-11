import useGetDatasetForProject from '@/hooks/useGetDatasetForProject';
import { IDataset } from '@/models/Dataset.model';
import { datatypesAreCompatible, tagsMatch } from '@/utils/Datatype.helpers';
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
import { stringMatchesRegex } from './FilteredSubjectSessionGlobalDisplayTable';

function FilteredSubjectSessionByInputDisplayTable({
    projectId,
    input,
    globalSessionFilter,
    globalSubjectFilter,
    datatypeTagFilters,
    tagFilters,
    inputSubject,
    inputSession,
}: {
    projectId: string;
    input: { datatypeId: string; datatypeTags: string[] };
    datatypeTagFilters: string[];
    tagFilters: string[];
    globalSubjectFilter: string | undefined;
    globalSessionFilter: string | undefined;
    inputSubject: string | undefined;
    inputSession: string | undefined;
}) {
    const { data: datasets, isLoading, isError } = useGetDatasetForProject(projectId, undefined);

    const { subjectSessionCases } = useMemo(() => {
        if (!datasets) return { subjectSessionCases: [] };
        const map = new Map<
            string,
            { numIncluded: number; subjectSessionCount: { dataset: IDataset; included: boolean }[] }
        >();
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

            // if we have filtered it out by subject/session, then we dont want to show it
            if (globalSubjectFilter || globalSessionFilter) {
                if (
                    !stringMatchesRegex(dataset.meta.subject, globalSubjectFilter) ||
                    !stringMatchesRegex(dataset.meta.session, globalSessionFilter)
                ) {
                    return;
                }
            }

            if (inputSubject || inputSession) {
                if (
                    !stringMatchesRegex(dataset.meta.subject, inputSubject) ||
                    !stringMatchesRegex(dataset.meta.session, inputSession)
                ) {
                    return;
                }
            }

            // we dont want to show the dataset if its not relevant
            if (!datatypesAreCompatible(input, datasetDatatypeObj, false)) {
                if (map.get(subjectSession) === undefined) {
                    map.set(subjectSession, { numIncluded: 0, subjectSessionCount: [] });
                }
                return;
            }

            const subjectSessionFromMap = map.get(subjectSession);
            let isIncluded = true;
            if (datatypeTagFilters.length > 0) {
                isIncluded = datatypesAreCompatible(
                    {
                        ...input,
                        datatypeTags: [...input.datatypeTags, ...datatypeTagFilters],
                    },
                    datasetDatatypeObj,
                    false
                );
            }
            if (isIncluded && tagFilters.length > 0) {
                isIncluded = tagsMatch(tagFilters, dataset.tags || [], false);
            }

            if (subjectSessionFromMap === undefined) {
                map.set(subjectSession, {
                    subjectSessionCount: [
                        {
                            dataset,
                            included: isIncluded,
                        },
                    ],
                    numIncluded: isIncluded ? 1 : 0,
                });
            } else {
                map.set(subjectSession, {
                    subjectSessionCount: [
                        ...subjectSessionFromMap.subjectSessionCount,
                        {
                            dataset,
                            included: isIncluded,
                        },
                    ],
                    numIncluded: isIncluded ? ++subjectSessionFromMap.numIncluded : subjectSessionFromMap.numIncluded,
                });
            }
        });

        return {
            subjectSessionCases: Array.from(map).map(([subjectSession, candidates]) => ({
                subjectSession: subjectSession,
                candidates,
            })),
        };
    }, [datasets, datatypeTagFilters, globalSessionFilter, globalSubjectFilter, input, tagFilters]);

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
        <Card p="3" pr="0" variant="outline" h="100%" flex="1 1 0" overflowY="hidden" boxShadow="none">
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
                                    {candidates.numIncluded === 0 ? (
                                        <Tooltip
                                            placement="top"
                                            label={`${subjectSession} does not have any compatible data for this input`}
                                        >
                                            <Icon fontSize="1.4rem" color="warning">
                                                <CircleSlash />
                                            </Icon>
                                        </Tooltip>
                                    ) : candidates.numIncluded === 1 ? (
                                        <Tooltip placement="top" label="Ready for processing">
                                            <Icon fontSize="1.4rem" color="success">
                                                <CheckCircle />
                                            </Icon>
                                        </Tooltip>
                                    ) : (
                                        <Tooltip
                                            placement="top"
                                            label={`${subjectSession} has ${candidates.numIncluded} candidates for this input. Add some filters to reduce the number of candidates.`}
                                        >
                                            <Icon fontSize="1.4rem" color="error">
                                                <AlertCircle />
                                            </Icon>
                                        </Tooltip>
                                    )}
                                </Td>
                                <Td>{subjectSession}</Td>
                                <Td>
                                    {candidates.subjectSessionCount.length === 0 && (
                                        <Text color="warning" fontSize="xs">
                                            No compatible data found
                                        </Text>
                                    )}
                                    <Box>
                                        {candidates.subjectSessionCount.map(({ included, dataset }) => (
                                            <Box key={dataset._id} display="flex" alignItems="center">
                                                <Datatype
                                                    skipped={!included}
                                                    name={dataset.datatype?.name || ''}
                                                    datatypeTags={dataset.datatype_tags || []}
                                                    supportsJupyterNotebook={dataset.datatype?.groupAnalysis || false}
                                                />
                                                {dataset.tags?.map((tag) => (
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

export default FilteredSubjectSessionByInputDisplayTable;
