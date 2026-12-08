import { datasetQueries, IDatasetWithDatatypeAndUIs } from '@/hooks/datasetQueries';
import { getMuiPaletteColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import {
    alpha,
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
import { AlertTriangle, CheckCircle } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import DatasetModal from './DatasetModal/DatasetModal';
import useModalState from './DatasetModal/usModalState';
import Datatype from './Datatype';
import DatatypeChip from './DatatypeChips';
import {
    getSubjectSessionInclusionStatus,
    selectSubjectSessionCases,
    SubjectSessionInputStatus,
} from './FilteredSubjectSessionByInputDisplayTable.helpers';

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
    datasets: datasetsProp,
    hasAmbiguousCases = false,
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
    /** When set, use these datasets instead of fetching all project datasets. */
    datasets?: IDatasetWithDatatypeAndUIs[];
    hasAmbiguousCases?: boolean;
}) {
    const theme = useTheme();
    const {
        data: projectDatasets,
        isLoading,
        isError,
    } = useQuery({
        ...datasetQueries.project.id(projectId, undefined),
        enabled: !datasetsProp && !!projectId,
    });
    const { open, close, isOpen } = useModalState();
    const [selectedDatasetId, setSelectedDatasetId] = useState<string | undefined>(undefined); // for the dataset modal

    const subjectSessionCases = useMemo(() => {
        const datasets = datasetsProp ?? projectDatasets?.datasets ?? [];
        const cases = getSubjectSessionInclusionStatus(
            input,
            datasets,
            globalSubjectFilter,
            globalSessionFilter,
            inputSubject,
            inputSession,
            datatypeTagFilters,
            tagFilters
        );
        return selectSubjectSessionCases(cases, { subjectSessionIds, statusFilter });
    }, [
        datasetsProp,
        datatypeTagFilters,
        globalSessionFilter,
        globalSubjectFilter,
        input,
        inputSession,
        inputSubject,
        projectDatasets?.datasets,
        statusFilter,
        subjectSessionIds,
        tagFilters,
    ]);

    if (!datasetsProp && isError) {
        return (
            <Typography color="warning" variant="body2">
                There was an error
            </Typography>
        );
    }

    if (!datasetsProp && isLoading) {
        return <Skeleton height="100%" width="100%" />;
    }

    if (subjectSessionCases.length === 0) {
        return (
            <Box display="flex" justifyContent="left">
                <Typography variant="body2" color="text.secondary">
                    {hasAmbiguousCases ? 'No subject/sessions' : 'All done! All ambiguous cases have been resolved.'}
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
                            let rowPaletteColor: ReturnType<typeof getMuiPaletteColorForTaskStatus> | undefined;
                            let textColor = '';
                            let icon;
                            if (candidates.numIncluded === 0) {
                                infoMessage = `Ambiguity Resolved - The automation will not process data for this subject/session`;
                                textColor = theme.palette.text.secondary;
                                icon = <CheckCircle size={14} color={theme.palette.text.secondary} />;
                            } else if (candidates.numIncluded === 1) {
                                infoMessage = `Ready`;
                                rowPaletteColor = getMuiPaletteColorForTaskStatus(ETaskStatus.FINISHED);
                                textColor = theme.palette.success.light;
                                icon = <CheckCircle size={14} color={theme.palette.success.light} />;
                            } else {
                                infoMessage = `Ambiguous: ${candidates.numIncluded} matches found`;
                                rowPaletteColor = getMuiPaletteColorForTaskStatus(ETaskStatus.UNKNOWN);
                                textColor = theme.palette.primary.light;
                                icon = <AlertTriangle size={14} color={theme.palette.primary.light} />;
                            }
                            const rowColor = rowPaletteColor ? alpha(theme.palette[rowPaletteColor].light, 0.1) : '';
                            const subjectSessionWithStatus = (
                                <>
                                    {subjectSession}
                                    <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                                        <Box display="flex" flexShrink={0}>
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
                                </>
                            );

                            if (candidates.subjectSessionCount.length === 0) {
                                return (
                                    <TableRow key={subjectSession} sx={{ backgroundColor: rowColor }}>
                                        <TableCell>{subjectSessionWithStatus}</TableCell>
                                        <TableCell></TableCell>
                                        <TableCell></TableCell>
                                        <TableCell></TableCell>
                                        <TableCell></TableCell>
                                    </TableRow>
                                );
                            }

                            return (
                                <React.Fragment key={subjectSession}>
                                    {candidates.subjectSessionCount.map(({ included, dataset }, index) => (
                                        <TableRow key={dataset._id} sx={{ backgroundColor: rowColor }}>
                                            {index === 0 && (
                                                <TableCell rowSpan={candidates.subjectSessionCount.length}>
                                                    {subjectSessionWithStatus}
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
                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        flexWrap: 'wrap',
                                                        gap: 0.5,
                                                    }}
                                                >
                                                    {dataset.tags?.map((tag) => (
                                                        <Typography key={tag} variant="body2" sx={{ fontSize: '10px' }}>
                                                            {tag}
                                                        </Typography>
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
