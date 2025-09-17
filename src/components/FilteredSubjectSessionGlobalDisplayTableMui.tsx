import { datasetQueries } from '@/hooks/datasetQueries';
import {
    Card,
    Link,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

export function stringMatchesRegex(str: string | undefined, regex: string | undefined) {
    const regexp = new RegExp(regex || '');
    return regexp.test(str || '');
}

function FilteredSubjectSessionGlobalDisplayTableMui({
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
            <Typography color="error" variant="body2">
                There was an error
            </Typography>
        );
    }

    if (isLoading) {
        return <Skeleton height="100%" flex="1 1 0" />;
    }

    return (
        <>
            {invalidRegex ? (
                <Typography color="error" variant="body2">
                    Invalid regex!
                </Typography>
            ) : (
                <Typography color="text.secondary" variant="body2">
                    Use the table below to visualize your filters. For help with regex, visit{' '}
                    <Link href="https://regex101.com/" target="_blank" sx={{ textDecoration: 'underline' }}>
                        Regex101
                    </Link>
                    .
                </Typography>
            )}
            {subjects.length === 0 ? (
                <Typography color="warning.main" variant="body2">
                    No subjects
                </Typography>
            ) : (
                <Card
                    variant="outlined"
                    sx={{
                        p: 3,
                        pr: 0,
                        height: '100%',
                        flex: '1 1 0',
                        overflowY: 'hidden',
                        boxShadow: 'none',
                    }}
                >
                    <TableContainer sx={{ height: '100%', overflowY: 'auto', pr: 6 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Subject</TableCell>
                                    <TableCell>Session</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {subjects.map(({ subjectSession, subjectString, sessionString, isIncluded }) => (
                                    <TableRow
                                        key={subjectSession}
                                        sx={{
                                            backgroundColor: isIncluded ? 'success.light' : 'error.light',
                                            '&:hover': {
                                                backgroundColor: isIncluded ? 'success.main' : 'error.main',
                                            },
                                        }}
                                    >
                                        <TableCell>{subjectString}</TableCell>
                                        <TableCell>{sessionString}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </>
    );
}

export default FilteredSubjectSessionGlobalDisplayTableMui;
