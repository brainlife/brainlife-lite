import { datasetQueries } from '@/hooks/datasetQueries';
import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import {
    Box,
    Card,
    CircularProgress,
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

function FilteredSubjectSessionGlobalDisplayTable({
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
        return <CircularProgress />;
    }

    return (
        <Box>
            {invalidRegex ? (
                <Typography color="error" variant="body2">
                    Invalid regex!
                </Typography>
            ) : subjects.length === 0 ? (
                <Typography color="warning.main" variant="body2">
                    No subjects
                </Typography>
            ) : (
                <Card>
                    <TableContainer sx={{ height: '100%', overflow: 'auto', maxHeight: '600px' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>
                                        <Typography variant="caption" fontSize="10px">
                                            Subject
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption" fontSize="10px">
                                            Session
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {subjects.map(({ subjectSession, subjectString, sessionString, isIncluded }) => {
                                    const rowColor = isIncluded
                                        ? getPastelColorForTaskStatus(ETaskStatus.FINISHED)
                                        : '';

                                    return (
                                        <TableRow
                                            key={subjectSession}
                                            sx={{
                                                backgroundColor: rowColor,
                                                '&:hover': {
                                                    opacity: 0.8,
                                                },
                                            }}
                                        >
                                            <TableCell>{subjectString}</TableCell>
                                            <TableCell>{sessionString}</TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}
        </Box>
    );
}

export default FilteredSubjectSessionGlobalDisplayTable;
