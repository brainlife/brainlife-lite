import { datasetQueries } from '@/hooks/datasetQueries';
import { getPastelColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { IDataset } from '@/models/Dataset.model';
import { ETaskStatus } from '@/models/Instance.model';
import { datatypesAreCompatible, tagsMatch } from '@/utils/Datatype.helpers';
import {
    Box,
    Button,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    useTheme,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle, CircleSlash } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import DatasetModal from './DatasetModal/DatasetModal';
import useModalState from './DatasetModal/usModalState';
import Datatype from './Datatype';
import DatatypeChip from './DatatypeChips';
import { stringMatchesRegex } from './FilteredSubjectSessionDisplayTable';

export type SubjectSessionInputStatus = 'ambiguous' | 'resolved' | 'excluded';

export function getSubjectSessionInputStatus(numIncluded: number): SubjectSessionInputStatus {
    if (numIncluded === 0) return 'excluded';
    if (numIncluded === 1) return 'resolved';
    return 'ambiguous';
}

type SubjectSessionCase = {
    subjectSession: string;
    candidates: {
        numIncluded: number;
        subjectSessionCount: {
            dataset: IDataset;
            included: boolean;
        }[];
    };
};

/** Restrict cases to known subject/sessions (e.g. rule-log ambiguous groups) and/or a status chip. */
export function selectSubjectSessionCases(
    cases: SubjectSessionCase[],
    options?: {
        subjectSessionIds?: string[];
        statusFilter?: SubjectSessionInputStatus;
    }
): SubjectSessionCase[] {
    let result = cases;
    if (options?.subjectSessionIds) {
        const byId = new Map(cases.map((entry) => [entry.subjectSession, entry]));
        result = options.subjectSessionIds.map(
            (subjectSession) =>
                byId.get(subjectSession) ?? {
                    subjectSession,
                    candidates: { numIncluded: 0, subjectSessionCount: [] },
                }
        );
    }
    if (options?.statusFilter) {
        result = result.filter(
            ({ candidates }) => getSubjectSessionInputStatus(candidates.numIncluded) === options.statusFilter
        );
    }
    return result;
}

export const getSubjectSessionInclusionStatus = (
    input: { datatypeId: string; datatypeTags: string[] },
    datasets: IDataset[],
    globalSubjectFilter: string | undefined,
    globalSessionFilter: string | undefined,
    inputSubject: string | undefined,
    inputSession: string | undefined,
    datatypeTagFilters: string[],
    tagFilters: string[]
): {
    subjectSession: string;
    candidates: {
        numIncluded: number;
        subjectSessionCount: {
            dataset: IDataset;
            included: boolean;
        }[];
    };
}[] => {
    if (!datasets) return [];
    const map = new Map<
        string,
        { numIncluded: number; subjectSessionCount: { dataset: IDataset; included: boolean }[] }
    >();
    try {
        datasets.forEach((dataset) => {
            if (!dataset.meta?.subject && !dataset.meta?.session) return;

            const datasetDatatypeId = dataset.datatype?._id || '';
            const datasetDatatypeTags = dataset.datatype_tags || [];

            const sessionString = dataset.meta.session ? `/${dataset.meta.session}` : '';
            const subjectSession = `${dataset.meta.subject || ''}${sessionString}`;

            // if we have filtered it out by global subject/session, then we dont want to show it
            if (globalSubjectFilter && !stringMatchesRegex(dataset.meta.subject, globalSubjectFilter)) return;
            if (globalSessionFilter && !stringMatchesRegex(dataset.meta.session, globalSessionFilter)) return;
            if (inputSubject && !stringMatchesRegex(dataset.meta.subject, inputSubject)) return;
            if (inputSession && !stringMatchesRegex(dataset.meta.session, inputSession)) return;

            // this only yields the statuses for a specific input. If the input doesn't match up for the given subject/session, then we dont want to show it as
            // it isn't relevant
            if (
                !datatypesAreCompatible(
                    { datatype: input.datatypeId, datatypeTags: input.datatypeTags },
                    { datatype: datasetDatatypeId, datatypeTags: datasetDatatypeTags },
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
                    { datatype: input.datatypeId, datatypeTags: [...input.datatypeTags, ...datatypeTagFilters] },
                    { datatype: datasetDatatypeId, datatypeTags: datasetDatatypeTags },
                    false
                );
            }
            if (isIncluded && tagFilters.length > 0) {
                isIncluded = tagsMatch(tagFilters, dataset.tags || [], false);
            }

            const subjectSessionFromMap = map.get(subjectSession);
            if (subjectSessionFromMap === undefined) {
                map.set(subjectSession, {
                    subjectSessionCount: [{ dataset, included: isIncluded }],
                    numIncluded: isIncluded ? 1 : 0,
                });
            } else {
                map.set(subjectSession, {
                    subjectSessionCount: [
                        ...subjectSessionFromMap.subjectSessionCount,
                        { dataset, included: isIncluded },
                    ],
                    numIncluded: isIncluded ? ++subjectSessionFromMap.numIncluded : subjectSessionFromMap.numIncluded,
                });
            }
        });

        return Array.from(map).map(([subjectSession, candidates]) => ({
            subjectSession: subjectSession,
            candidates,
        }));
    } catch (error) {
        console.error(error);
        return [];
    }
};

function FilteredSubjectSessionByInputDisplayTable({
    projectId,
    input,
    globalSessionFilter,
    globalSubjectFilter,
    datatypeTagFilters,
    tagFilters,
    inputSubject,
    inputSession,
    statusFilter,
    subjectSessionIds,
}: {
    projectId: string;
    input: { datatypeId: string; datatypeTags: string[]; isMulti: boolean };
    datatypeTagFilters: string[];
    tagFilters: string[];
    globalSubjectFilter: string | undefined;
    globalSessionFilter: string | undefined;
    inputSubject: string | undefined;
    inputSession: string | undefined;
    /** When set, only render subject/session groups with this resolution status. */
    statusFilter?: SubjectSessionInputStatus;
    /** When set, only include these subject/session ids (e.g. rule-log ambiguous groups). */
    subjectSessionIds?: string[];
}) {
    const theme = useTheme();
    const { data: datasets, isLoading, isError } = useQuery(datasetQueries.project.id(projectId, undefined));
    const { open, close, isOpen } = useModalState();
    const [selectedDatasetId, setSelectedDatasetId] = useState<string | undefined>(undefined); // for the dataset modal

    const subjectSessionCases = useMemo(() => {
        const cases = getSubjectSessionInclusionStatus(
            input,
            datasets?.datasets || [],
            globalSubjectFilter,
            globalSessionFilter,
            inputSubject,
            inputSession,
            datatypeTagFilters,
            tagFilters
        );
        return selectSubjectSessionCases(cases, { subjectSessionIds, statusFilter });
    }, [
        datasets,
        datatypeTagFilters,
        globalSessionFilter,
        globalSubjectFilter,
        input,
        inputSession,
        inputSubject,
        statusFilter,
        subjectSessionIds,
        tagFilters,
    ]);

    if (isError) {
        return (
            <Typography color="warning" variant="body2">
                There was an error
            </Typography>
        );
    }

    if (isLoading) {
        return <Skeleton height="100%" width="100%" />;
    }

    if (subjectSessionCases.length === 0) {
        return (
            <Box display="flex" justifyContent="left">
                <Typography variant="body2" color="text.secondary">
                    {statusFilter
                        ? 'No subject/sessions match this status.'
                        : 'There are no subject/sessions that match this datatype'}
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            <TableContainer>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                <Typography variant="caption" fontSize="10px">
                                    Status
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Typography variant="caption" fontSize="10px">
                                    Subject/Session
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Typography variant="caption" fontSize="10px">
                                    Datatypes
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Typography variant="caption" fontSize="10px">
                                    Datatype Tags
                                </Typography>
                            </TableCell>
                            <TableCell>
                                <Typography variant="caption" fontSize="10px">
                                    Annotations
                                </Typography>
                            </TableCell>
                            <TableCell></TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {subjectSessionCases.map(({ subjectSession, candidates }) => {
                            let infoMessage = '';
                            let rowColor = '';
                            let textColor = '';
                            let icon;
                            if (candidates.numIncluded === 0) {
                                infoMessage = `No compatible matches`;
                                textColor = theme.palette.text.secondary;
                                icon = <CircleSlash color="gray" />;
                            } else if (candidates.numIncluded === 1) {
                                infoMessage = `Ready for processing`;
                                rowColor = getPastelColorForTaskStatus(ETaskStatus.FINISHED) ?? '';
                                textColor = theme.palette.success.dark;
                                icon = <CheckCircle color="green" />;
                            } else {
                                infoMessage = `Warning: Ambiguous! ${candidates.numIncluded} matches found for this input. Use filters to select the appropriate ${input.isMulti ? 'datasets' : 'dataset'}.`;
                                rowColor = getPastelColorForTaskStatus(ETaskStatus.UNKNOWN) ?? '';
                                textColor = theme.palette.primary.dark;
                                icon = <AlertTriangle color="#b7791f" />;
                            }

                            if (candidates.subjectSessionCount.length === 0) {
                                return (
                                    <TableRow key={subjectSession} sx={{ backgroundColor: rowColor }}>
                                        <TableCell>
                                            <Box display="flex" alignItems="center">
                                                <Box mr={2} fontSize="12px">
                                                    {icon}
                                                </Box>
                                                <Typography
                                                    color={textColor}
                                                    maxWidth="300px"
                                                    whiteSpace="wrap"
                                                    fontSize="10px"
                                                    lineHeight="normal"
                                                >
                                                    {infoMessage}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>{subjectSession}</TableCell>
                                        <TableCell></TableCell>
                                        <TableCell></TableCell>
                                        <TableCell></TableCell>
                                    </TableRow>
                                );
                            }

                            return (
                                <React.Fragment key={subjectSession}>
                                    {candidates.subjectSessionCount.map(({ included, dataset }, index) => (
                                        <TableRow
                                            key={dataset._id}
                                            sx={{
                                                backgroundColor: rowColor,
                                            }}
                                        >
                                            {index === 0 && (
                                                <TableCell rowSpan={candidates.subjectSessionCount.length}>
                                                    <Box display="flex" alignItems="center">
                                                        <Box mr={2} fontSize="12px">
                                                            {icon}
                                                        </Box>
                                                        <Typography
                                                            color={textColor}
                                                            maxWidth="300px"
                                                            whiteSpace="wrap"
                                                            fontSize="10px"
                                                            lineHeight="normal"
                                                        >
                                                            {infoMessage}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                            )}
                                            {index === 0 && (
                                                <TableCell rowSpan={candidates.subjectSessionCount.length}>
                                                    {subjectSession}
                                                </TableCell>
                                            )}
                                            <TableCell
                                                sx={{
                                                    backgroundColor: included ? 'transparent' : 'white',
                                                }}
                                            >
                                                <Datatype
                                                    size="sm"
                                                    name={dataset.datatype?.name || ''}
                                                    useShortName
                                                    displayMode="single-line-all"
                                                    datatypeTags={[]}
                                                    annotations={[]}
                                                />
                                            </TableCell>
                                            <TableCell
                                                sx={{
                                                    backgroundColor: included ? 'transparent' : 'white',
                                                }}
                                            >
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                    {dataset.datatype_tags?.map((datatypeTag) => (
                                                        <DatatypeChip
                                                            key={datatypeTag}
                                                            textContent={datatypeTag}
                                                            displayMode="single-line-all"
                                                            variant="filled"
                                                            datatypeTagStyles={{
                                                                fontSize: 10,
                                                                height: 16,
                                                                padding: 2,
                                                                margin: 2,
                                                            }}
                                                        />
                                                    ))}
                                                </Box>
                                            </TableCell>
                                            <TableCell sx={{ backgroundColor: included ? 'transparent' : 'white' }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                    {dataset.tags?.map((tag) => (
                                                        <DatatypeChip
                                                            key={tag}
                                                            textContent={tag}
                                                            displayMode="single-line-all"
                                                            variant="outlined"
                                                            datatypeTagStyles={{
                                                                fontSize: 10,
                                                                height: 16,
                                                                padding: 2,
                                                                margin: 2,
                                                            }}
                                                        />
                                                    ))}
                                                </Box>
                                            </TableCell>
                                            <TableCell sx={{ backgroundColor: included ? 'transparent' : 'white' }}>
                                                <DatasetModal
                                                    open={isOpen && selectedDatasetId === dataset._id}
                                                    onClose={close}
                                                    datasetId={dataset._id}
                                                />
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    sx={{ padding: 0 }}
                                                    onClick={() => {
                                                        setSelectedDatasetId(dataset._id);
                                                        open();
                                                    }}
                                                >
                                                    Edit
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </React.Fragment>
                            );
                        })}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default FilteredSubjectSessionByInputDisplayTable;
