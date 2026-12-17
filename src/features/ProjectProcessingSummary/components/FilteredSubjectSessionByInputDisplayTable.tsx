import { IDatasetWithDatatypeAndUIs } from '@/domains/dataset/datasetQueries';
import {
    Box,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useFilteredSubjectSessionByInput } from '../hooks/useFilteredSubjectSessionByInput';
import { SubjectSessionInputStatus } from './FilteredSubjectSessionByInputDisplayTable.helpers';
import FilteredSubjectSessionByInputRows from './FilteredSubjectSessionByInputRows';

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
    const {
        isLoading,
        isError,
        subjectSessionCases,
        isDatasetModalOpen,
        handleDatasetModalClose,
        handleDatasetEditOpen,
    } = useFilteredSubjectSessionByInput({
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
    });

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
                        <FilteredSubjectSessionByInputRows
                            subjectSessionCases={subjectSessionCases}
                            isDatasetModalOpen={isDatasetModalOpen}
                            onDatasetModalClose={handleDatasetModalClose}
                            onDatasetEditOpen={handleDatasetEditOpen}
                        />
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
}

export default FilteredSubjectSessionByInputDisplayTable;
