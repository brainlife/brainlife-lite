import { datasetQueries } from '@/hooks/datasetQueries';
import { Card, Link, Skeleton, Table, TableContainer, Tbody, Td, Text, Th, Thead, Tr } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

export function stringMatchesRegex(str: string | undefined, regex: string | undefined) {
    const regexp = new RegExp(regex || '');
    return regexp.test(str || '');
}

function FilteredSubjectSessionGlobalDisplayTableChakra({
    projectId,
    subjectFilterRegex,
    sessionFilterRegex,
}: {
    projectId: string;
    subjectFilterRegex: string | undefined;
    sessionFilterRegex: string | undefined;
}) {
    const { data: datasets, isLoading, isError } = useQuery(datasetQueries.project.id(projectId, undefined));
    const [invalidRegex, setInvalidRegex] = useState(false);

    const subjects = useMemo(() => {
        setInvalidRegex(false);
        if (!datasets?.datasets) return [];
        const map = new Map<
            string,
            {
                isIncluded: boolean;
                subjectString: string;
                sessionString: string;
            }
        >();
        try {
            datasets.datasets.forEach((dataset) => {
                if (!dataset.meta?.subject && !dataset.meta?.session) return;
                const sessionString = dataset.meta.session ? `/${dataset.meta.session}` : '';
                const subjectSession = `${dataset.meta.subject || ''}${sessionString}`;

                if (!map.has(subjectSession)) {
                    let isIncluded = true;
                    if (subjectFilterRegex) {
                        isIncluded = stringMatchesRegex(dataset?.meta?.subject || '', subjectFilterRegex);
                    }

                    if (isIncluded && sessionFilterRegex) {
                        isIncluded = stringMatchesRegex(dataset?.meta?.session || '', sessionFilterRegex);
                    }
                    map.set(subjectSession, {
                        isIncluded,
                        subjectString: dataset?.meta?.subject || '',
                        sessionString: dataset?.meta?.session || '',
                    });
                }
            });
            return Array.from(map).map(([key, value]) => {
                return {
                    subjectSession: key,
                    isIncluded: value.isIncluded,
                    subjectString: value.subjectString,
                    sessionString: value.sessionString,
                };
            });
        } catch (error) {
            setInvalidRegex(true);
            return [];
        }
    }, [datasets, subjectFilterRegex, sessionFilterRegex]);

    if (isError) {
        return (
            <Text color="error" fontSize="sm">
                There was an error
            </Text>
        );
    }

    if (isLoading) {
        return <Skeleton h="100%" flex="1 1 0" />;
    }

    return (
        <>
            {invalidRegex ? (
                <Text color="error" fontSize="sm">
                    Invalid regex!
                </Text>
            ) : (
                <Text color="muted" fontSize="sm">
                    Use the table below to visualize your filters. For help with regex, visit{' '}
                    <Link textDecoration="underline" href="https://regex101.com/" target="_blank">
                        Regex101
                    </Link>
                    .
                </Text>
            )}
            {subjects.length === 0 ? (
                <Text color="warning" fontSize="sm">
                    No subjects
                </Text>
            ) : (
                <Card p="3" pr="0" variant="outline" h="100%" flex="1 1 0" overflowY="hidden" boxShadow="none">
                    <TableContainer h="100%" overflowY="auto" pr="6">
                        <Table size="sm">
                            <Thead>
                                <Tr>
                                    <Th>Subject</Th>
                                    <Th>Session</Th>
                                </Tr>
                            </Thead>
                            <Tbody>
                                {subjects.map(({ subjectSession, subjectString, sessionString, isIncluded }) => (
                                    <Tr key={subjectSession} bgColor={isIncluded ? 'green.50' : 'red.50'}>
                                        <Td>{subjectString}</Td>
                                        <Td>{sessionString}</Td>
                                    </Tr>
                                ))}
                            </Tbody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </>
    );
}

export default FilteredSubjectSessionGlobalDisplayTableChakra;
