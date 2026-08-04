import DatatypeNext from '@/components/DatatypeNext';
import FilteredSubjectSessionByInputDisplayTable, {
    getSubjectSessionInclusionStatus,
    getSubjectSessionInputStatus,
    selectSubjectSessionCases,
    SubjectSessionInputStatus,
} from '@/components/FilteredSubjectSessionByInputDisplayTable';
import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { IDatasetWithDatatypeAndUIs } from '@/hooks/datasetQueries';
import { IApp, IDataType } from '@/models/App.model';
import { Box, FormControl, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import ResolveAmbiguousCasesInputAnnotationFilter from './ResolveAmbiguousCasesInputAnnotationFilter';
import ResolveAmbiguousCasesInputDatatypeTagFilter from './ResolveAmbiguousCasesInputDatatypeTagFilter';

const STATUS_FILTERS: { status: SubjectSessionInputStatus; label: string }[] = [
    { status: 'ambiguous', label: 'Ambiguous' },
    { status: 'resolved', label: 'Resolved' },
];

function ResolveAmbiguousCasesInput({
    projectId,
    input,
    value,
    onChange,
    globalSessionFilter,
    globalSubjectFilter,
    subjectSessionIds,
    datasets,
}: {
    projectId: string;
    input: IApp['inputs'][0];
    value: IRuleInputControl;
    onChange: (newValue: IRuleInputControl) => void;
    globalSessionFilter: string | undefined;
    globalSubjectFilter: string | undefined;
    /** Rule-log subject/session ids that need resolution for this input. */
    subjectSessionIds?: string[];
    /** Candidate datasets from the rule log for this input. */
    datasets: IDatasetWithDatatypeAndUIs[];
}) {
    const datatype = input.datatype as IDataType;
    const [statusFilter, setStatusFilter] = useState<SubjectSessionInputStatus>('ambiguous');

    const statusCounts = useMemo(() => {
        const counts: Record<SubjectSessionInputStatus, number> = {
            ambiguous: 0,
            resolved: 0,
        };
        const cases = selectSubjectSessionCases(
            getSubjectSessionInclusionStatus(
                {
                    datatypeId: datatype._id || '',
                    datatypeTags: input.datatype_tags || [],
                },
                datasets,
                globalSubjectFilter,
                globalSessionFilter,
                value.inputSubject || undefined,
                value.inputSession || undefined,
                value.filterByExtraDatatypeTags,
                value.filterByTags
            ),
            { subjectSessionIds }
        );
        for (const { candidates } of cases) {
            counts[getSubjectSessionInputStatus(candidates.numIncluded)] += 1;
        }
        return counts;
    }, [
        datasets,
        datatype._id,
        globalSessionFilter,
        globalSubjectFilter,
        input.datatype_tags,
        subjectSessionIds,
        value.filterByExtraDatatypeTags,
        value.filterByTags,
        value.inputSession,
        value.inputSubject,
    ]);

    return (
        <Box>
            <Stack spacing={1}>
                {input.multi && (
                    <FormControl>
                        <Typography variant="subtitle2" gutterBottom>
                            Input
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                            This input can take multiple datasets. Enter the number of the expected number of datasets
                            for each subject/session
                        </Typography>
                        <TextField
                            placeholder="Number of inputs"
                            size="small"
                            type="number"
                            value={value.inputMultiCount || ''}
                            onChange={(e) => {
                                const newVal = e.target.value;
                                const num = parseInt(newVal);
                                onChange({
                                    ...value,
                                    inputMultiCount: num,
                                });
                            }}
                        />
                    </FormControl>
                )}
                <Box sx={{ display: 'flex', gap: 2, maxWidth: { xs: '100%', md: 800 } }}>
                    <ResolveAmbiguousCasesInputDatatypeTagFilter
                        value={value}
                        onChange={onChange}
                        datasets={datasets}
                    />
                    <ResolveAmbiguousCasesInputAnnotationFilter value={value} onChange={onChange} />
                </Box>
                <Box
                    sx={{
                        px: 1.5,
                        py: 1.25,
                        bgcolor: 'grey.50',
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        minWidth: 0,
                    }}
                >
                    <DatatypeNext
                        name={datatype.name || ''}
                        useShortName
                        size="lg"
                        optional={input.optional}
                        datatypeTags={[...(input.datatype_tags ?? []), ...value.filterByExtraDatatypeTags]}
                        annotations={value.filterByTags}
                        onDeleteDatatypeTag={(tag) => {
                            if (!value.filterByExtraDatatypeTags.includes(tag)) return;
                            onChange({
                                ...value,
                                filterByExtraDatatypeTags: value.filterByExtraDatatypeTags.filter((t) => t !== tag),
                            });
                        }}
                        onDeleteAnnotation={(tag) => {
                            onChange({
                                ...value,
                                filterByTags: value.filterByTags.filter((t) => t !== tag),
                            });
                        }}
                    />
                </Box>
            </Stack>

            <Box sx={{ mt: 4 }}>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={statusFilter}
                    onChange={(_event, nextStatus: SubjectSessionInputStatus | null) => {
                        if (nextStatus !== null) setStatusFilter(nextStatus);
                    }}
                    sx={{ mb: 1.5, '& .MuiToggleButton-root': { px: 1.5, textTransform: 'none' } }}
                >
                    {STATUS_FILTERS.map(({ status, label }) => (
                        <ToggleButton key={status} value={status}>
                            {label}: {statusCounts[status]}
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
                <FilteredSubjectSessionByInputDisplayTable
                    projectId={projectId}
                    input={{
                        datatypeId: (input?.datatype as IDataType)?._id || '',
                        datatypeTags: input.datatype_tags || [],
                        isMulti: input.multi || false,
                    }}
                    datatypeTagFilters={value.filterByExtraDatatypeTags}
                    globalSessionFilter={globalSessionFilter}
                    globalSubjectFilter={globalSubjectFilter}
                    tagFilters={value.filterByTags}
                    inputSession={value.inputSession || undefined}
                    inputSubject={value.inputSubject || undefined}
                    statusFilter={statusFilter}
                    subjectSessionIds={subjectSessionIds}
                    datasets={datasets}
                />
            </Box>
        </Box>
    );
}

export default ResolveAmbiguousCasesInput;
