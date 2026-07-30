import Datatype from '@/components/Datatype';
import { legacyBrainlifeStringToColor } from '@/components/DatatypeChakra';
import DatatypeChip from '@/components/DatatypeChips';
import FilteredSubjectSessionByInputDisplayTable, {
    getSubjectSessionInclusionStatus,
    getSubjectSessionInputStatus,
    selectSubjectSessionCases,
    SubjectSessionInputStatus,
} from '@/components/FilteredSubjectSessionByInputDisplayTable';
import { IRuleInputControl } from '@/features/ProjectProcessingPipeline/components/AddRuleModal.types';
import { datasetQueries } from '@/hooks/datasetQueries';
import { IApp, IDataType } from '@/models/App.model';
import {
    Box,
    Card,
    CardContent,
    CardHeader,
    Checkbox,
    FormControl,
    FormControlLabel,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import ResolveAmbiguousCasesInputAnnotationFilter from './ResolveAmbiguousCasesInputAnnotationFilter';
import ResolveAmbiguousCasesInputDatatypeTagFilter from './ResolveAmbiguousCasesInputDatatypeTagFilter';

const STATUS_FILTERS: { status: SubjectSessionInputStatus; label: string }[] = [
    { status: 'ambiguous', label: 'Ambiguous' },
    { status: 'excluded', label: 'Resolved (excluded)' },
    { status: 'resolved', label: 'Resolved' },
];

function ResolveAmbiguousCasesInput({
    input,
    value,
    onChange,
    globalSessionFilter,
    globalSubjectFilter,
    subjectSessionIds,
}: {
    input: IApp['inputs'][0];
    value: IRuleInputControl;
    onChange: (newValue: IRuleInputControl) => void;
    globalSessionFilter: string | undefined;
    globalSubjectFilter: string | undefined;
    /** Rule-log subject/session ids that need resolution for this input. */
    subjectSessionIds?: string[];
}) {
    const datatype = input.datatype as IDataType;
    const { projectId } = useParams<{ projectId: string }>();
    const [statusFilter, setStatusFilter] = useState<SubjectSessionInputStatus>('ambiguous');

    const color = legacyBrainlifeStringToColor(datatype.name || '');
    const { data: datasets } = useQuery(datasetQueries.project.id(projectId, undefined));

    const statusCounts = useMemo(() => {
        const counts: Record<SubjectSessionInputStatus, number> = {
            ambiguous: 0,
            resolved: 0,
            excluded: 0,
        };
        const cases = selectSubjectSessionCases(
            getSubjectSessionInclusionStatus(
                {
                    datatypeId: datatype._id || '',
                    datatypeTags: input.datatype_tags || [],
                },
                datasets?.datasets || [],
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
        datasets?.datasets,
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
        <Card variant="elevation" sx={{ borderTop: '4px solid', borderTopColor: 'primary.light' }}>
            <CardHeader
                sx={{ padding: '0.5rem 1rem' }}
                title={
                    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        {input.optional && (
                            <FormControl>
                                <FormControlLabel
                                    slotProps={{ typography: { variant: 'body2' } }}
                                    control={
                                        <Checkbox
                                            size="small"
                                            checked={value.includeInput}
                                            onChange={() => {
                                                const newVal = !value.includeInput;
                                                onChange({
                                                    ...value,
                                                    includeInput: newVal,
                                                    filterByExtraDatatypeTags: newVal
                                                        ? value.filterByExtraDatatypeTags
                                                        : [],
                                                    filterByTags: newVal ? value.filterByTags : [],
                                                });
                                            }}
                                        />
                                    }
                                    label="Use this input"
                                />
                            </FormControl>
                        )}
                        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                            <Datatype
                                name={datatype.name || ''}
                                useShortName
                                size="lg"
                                displayMode="multi-line"
                                datatypeTags={input.datatype_tags ?? []}
                                annotations={[]}
                            />
                            {value.filterByExtraDatatypeTags.map((tag) => (
                                <DatatypeChip
                                    key={tag}
                                    textContent={tag}
                                    displayMode="multi-line"
                                    variant="filled"
                                    datatypeTagStyles={{
                                        fontSize: 14,
                                        height: 22,
                                        padding: 2,
                                        margin: 2,
                                    }}
                                    onDelete={(text) => {
                                        onChange({
                                            ...value,
                                            filterByExtraDatatypeTags: value.filterByExtraDatatypeTags.filter(
                                                (t) => t !== text
                                            ),
                                        });
                                    }}
                                />
                            ))}
                            {value.filterByTags.map((tag) => (
                                <DatatypeChip
                                    key={tag}
                                    textContent={tag}
                                    displayMode="multi-line"
                                    variant="outlined"
                                    datatypeTagStyles={{
                                        fontSize: 14,
                                        height: 22,
                                        padding: 2,
                                        margin: 2,
                                    }}
                                    onDelete={(text) => {
                                        onChange({
                                            ...value,
                                            filterByTags: value.filterByTags.filter((t) => t !== text),
                                        });
                                    }}
                                />
                            ))}
                        </Box>
                        {value.includeInput && (
                            <Typography variant="body2" sx={{ fontSize: '12px', color: 'warning.dark' }}>
                                The app is trying to run for a subject/session, but it found multiple{' '}
                                <span style={{ color: color }}>{datatype.name}</span> datasets to choose from. Please
                                use the filters below to specify the desired dataset.
                            </Typography>
                        )}
                    </Box>
                }
            />
            <CardContent sx={{ padding: '0 1rem' }}>
                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    <Box sx={{ display: 'flex' }}>
                        {value.includeInput && (
                            <Stack spacing={2} sx={{ my: 1 }}>
                                {input.multi && (
                                    <FormControl>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Input
                                        </Typography>
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            sx={{ mb: 1, display: 'block' }}
                                        >
                                            This input can take multiple datasets. Enter the number of the expected
                                            number of datasets for each subject/session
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
                                <Box sx={{ display: 'flex', gap: 2 }}>
                                    <ResolveAmbiguousCasesInputDatatypeTagFilter value={value} onChange={onChange} />

                                    <ResolveAmbiguousCasesInputAnnotationFilter value={value} onChange={onChange} />
                                </Box>
                            </Stack>
                        )}
                    </Box>
                    <Box sx={{ width: '100%' }}>
                        {value.includeInput && projectId && (
                            <>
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
                                />
                            </>
                        )}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );
}

export default ResolveAmbiguousCasesInput;
