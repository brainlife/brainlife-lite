import { datasetQueries } from '@/hooks/datasetQueries';
import { IDataset } from '@/models/Dataset.model';
import { datatypesAreCompatible, formatDatatypeToShortName, tagsMatch } from '@/utils/Datatype.helpers';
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
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle, CircleSlash } from 'lucide-react';
import React, { useMemo } from 'react';
import DatatypeChakra from './DatatypeChakra';
import { stringMatchesRegex } from './FilteredSubjectSessionGlobalDisplayTableChakra';
import { useGetStoreDatatype } from './Flowchart/store/Flowchart.store.getters';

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
    input: { datatypeId: string; datatypeTags: string[]; isMulti: boolean };
    datatypeTagFilters: string[];
    tagFilters: string[];
    globalSubjectFilter: string | undefined;
    globalSessionFilter: string | undefined;
    inputSubject: string | undefined;
    inputSession: string | undefined;
}) {
    const { data: datasets, isLoading, isError } = useQuery(datasetQueries.project.id(projectId, undefined));
    const datatype = useGetStoreDatatype(input.datatypeId);
    const datatypeName = formatDatatypeToShortName(datatype?.name || '');

    const subjectSessionCases = useMemo(() => {
        if (!datasets) return [];
        const map = new Map<
            string,
            { numIncluded: number; subjectSessionCount: { dataset: IDataset; included: boolean }[] }
        >();
        datasets.datasets.forEach((dataset) => {
            if (!dataset.meta?.subject && !dataset.meta?.session) return;

            const datasetDatatypeId = dataset.datatype?._id || '';
            const datasetDatatypeTags = dataset.datatype_tags || [];

            const sessionString = dataset.meta.session ? `/${dataset.meta.session}` : '';
            const subjectSession = `${dataset.meta.subject || ''}${sessionString}`;

            // if we have filtered it out by global subject/session, then we dont want to show it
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

            // this table is only for a specific input. If the input doesn't match up for the given subject/session, then we dont want to show it
            if (
                !datatypesAreCompatible(
                    {
                        datatype: input.datatypeId,
                        datatypeTags: input.datatypeTags,
                    },
                    {
                        datatype: datasetDatatypeId,
                        datatypeTags: datasetDatatypeTags,
                    },
                    false
                )
            ) {
                if (map.get(subjectSession) === undefined) {
                    map.set(subjectSession, { numIncluded: 0, subjectSessionCount: [] });
                }
                return;
            }

            // this dataset has passed all the previous filters - it is valid
            let isIncluded = true;
            if (datatypeTagFilters.length > 0) {
                isIncluded = datatypesAreCompatible(
                    {
                        datatype: input.datatypeId,
                        datatypeTags: [...input.datatypeTags, ...datatypeTagFilters],
                    },
                    {
                        datatype: datasetDatatypeId,
                        datatypeTags: datasetDatatypeTags,
                    },
                    false
                );
            }
            if (isIncluded && tagFilters.length > 0) {
                isIncluded = tagsMatch(tagFilters, dataset.tags || [], false);
            }

            const subjectSessionFromMap = map.get(subjectSession);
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

        return Array.from(map)
            .map(([subjectSession, candidates]) => ({
                subjectSession: subjectSession,
                candidates,
            }))
            .sort((a, b) => b.candidates.numIncluded - a.candidates.numIncluded);
    }, [
        datasets,
        datatypeTagFilters,
        globalSessionFilter,
        globalSubjectFilter,
        input,
        inputSession,
        inputSubject,
        tagFilters,
    ]);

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
            <Box display="flex" justifyContent="left">
                <Text fontSize="sm" color="warning">
                    Your project does not contain any data that matches this datatype
                </Text>
            </Box>
        );
    }

    return (
        <Card p="3" pr="0" variant="outline" h="100%" flex="1 1 0" overflowY="hidden" boxShadow="none">
            <TableContainer h="100%" overflowY="auto">
                <Table size="sm">
                    <Thead>
                        <Tr>
                            <Th>
                                <Text fontSize="10px">Status</Text>
                            </Th>
                            <Th>
                                <Text fontSize="10px">Subject/Session</Text>
                            </Th>
                            <Th>
                                <Text fontSize="10px">Datatypes</Text>
                            </Th>
                            <Th>
                                <Text fontSize="10px">Data Tags</Text>
                            </Th>
                            <Th>
                                <Text fontSize="10px">Annotations</Text>
                            </Th>
                        </Tr>
                    </Thead>
                    <Tbody>
                        {subjectSessionCases.map(({ subjectSession, candidates }) => {
                            let infoMessage = '';
                            let rowColor = '';
                            let textColor = '';
                            let icon;
                            if (candidates.numIncluded === 0) {
                                infoMessage = `No compatible ${datatypeName} data`;
                                textColor = 'gray.600';
                                icon = <CircleSlash color="gray" />;
                            } else if (candidates.numIncluded === 1) {
                                infoMessage = `Ready for processing`;
                                rowColor = `green.50`;
                                textColor = 'green.900';
                                icon = <CheckCircle color="green" />;
                            } else {
                                infoMessage = `Warning: Ambiguous! ${candidates.numIncluded} ${datatypeName} datasets found for this input. Use filters to select the appropriate ${input.isMulti ? 'datasets' : 'dataset'}.`;
                                rowColor = `yellow.50`;
                                textColor = 'yellow.600';
                                icon = <AlertTriangle color="#b7791f" />;
                            }

                            if (candidates.subjectSessionCount.length === 0) {
                                return (
                                    <Tr key={subjectSession} bgColor={rowColor}>
                                        <Td>
                                            <Box display="flex" alignItems="center">
                                                <Icon mr="2" fontSize="1.4rem">
                                                    {icon}
                                                </Icon>
                                                <Text
                                                    color={textColor}
                                                    maxW="300px"
                                                    whiteSpace="wrap"
                                                    fontSize="10px"
                                                    lineHeight="normal"
                                                >
                                                    {infoMessage}
                                                </Text>
                                            </Box>
                                        </Td>
                                        <Td>{subjectSession}</Td>
                                        <Td></Td>
                                        <Td></Td>
                                        <Td></Td>
                                    </Tr>
                                );
                            }

                            return (
                                <React.Fragment key={subjectSession}>
                                    {candidates.subjectSessionCount.map(({ included, dataset }, index) => (
                                        <Tr key={dataset._id} bgColor={rowColor}>
                                            {index === 0 && (
                                                <Td rowSpan={candidates.subjectSessionCount.length}>
                                                    <Box display="flex" alignItems="center">
                                                        <Icon mr="2" fontSize="1.4rem">
                                                            {icon}
                                                        </Icon>
                                                        <Text
                                                            color={textColor}
                                                            maxW="300px"
                                                            whiteSpace="wrap"
                                                            fontSize="10px"
                                                            lineHeight="normal"
                                                        >
                                                            {infoMessage}
                                                        </Text>
                                                    </Box>
                                                </Td>
                                            )}
                                            {index === 0 && (
                                                <Td rowSpan={candidates.subjectSessionCount.length}>
                                                    {subjectSession}
                                                </Td>
                                            )}
                                            <Td bgColor={included ? '' : 'white'}>
                                                <DatatypeChakra
                                                    skipped={!included}
                                                    noOfLines={3}
                                                    size="xs"
                                                    name={dataset.datatype?.name || ''}
                                                    datatypeTags={[]}
                                                    supportsJupyterNotebook={dataset.datatype?.groupAnalysis || false}
                                                />
                                            </Td>
                                            <Td bgColor={included ? '' : 'white'}>
                                                <Box display="flex" flexWrap="wrap">
                                                    {dataset.datatype_tags?.map((tag) => (
                                                        <Box key={tag}>
                                                            <Tooltip placement="right" label={tag}>
                                                                <Badge
                                                                    colorScheme="primary"
                                                                    variant="solid"
                                                                    m="1px"
                                                                    fontSize="8px"
                                                                    marginTop="3px"
                                                                    px="4px"
                                                                    textTransform="none"
                                                                    maxWidth="100px"
                                                                    overflow="hidden"
                                                                    textOverflow="ellipsis"
                                                                    overflowWrap="anywhere"
                                                                >
                                                                    {tag}
                                                                </Badge>
                                                            </Tooltip>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Td>
                                            <Td bgColor={included ? '' : 'white'}>
                                                <Box display="flex" flexWrap="wrap">
                                                    {dataset.tags?.map((tag) => (
                                                        <Box key={tag}>
                                                            <Tooltip placement="right" label={tag}>
                                                                <Badge
                                                                    variant="outline"
                                                                    m="1px"
                                                                    fontSize="8px"
                                                                    marginTop="3px"
                                                                    px="4px"
                                                                    textTransform="none"
                                                                    maxWidth="100px"
                                                                    overflow="hidden"
                                                                    textOverflow="ellipsis"
                                                                    overflowWrap="anywhere"
                                                                >
                                                                    {tag}
                                                                </Badge>
                                                            </Tooltip>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Td>
                                        </Tr>
                                    ))}
                                </React.Fragment>
                            );
                        })}
                    </Tbody>
                </Table>
            </TableContainer>
        </Card>
    );
}

export default FilteredSubjectSessionByInputDisplayTable;
