import Datatype from '@/domains/datatype/Datatype';
import DebouncedFreeSoloFilter from '@/ui/DebouncedFreeSoloFilter';
import { DataTableFiltersState } from '@/domains/dataset/Dataset.helpers';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { projectQueries } from '@/domains/project/projectQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { getId } from '@/lib/mongoId';
import { Autocomplete, Box, Button, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { memo, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import type { AutocompleteOptionProps } from '@/ui/autocompleteOption';

const compactFieldSx = {
    '& .MuiOutlinedInput-root': {
        fontSize: 13,
        height: 30,
    },
    '& .MuiInputLabel-root': {
        fontSize: 13,
    },
    '& .MuiInputLabel-root:not(.MuiInputLabel-shrink)': {
        transform: 'translate(14px, 6px) scale(1)',
    },
    '& .MuiSvgIcon-root': {
        fontSize: 16,
    },
};

function DataTableFilters({
    filters,
    updateFilter,
    clearFilters,
}: {
    filters: DataTableFiltersState;
    updateFilter: (updates: Partial<DataTableFiltersState>) => void;
    clearFilters: () => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const { data: datatypesMap, isLoading: isLoadingDatatypes } = useQuery(datatypeQueries.datatypeMap());
    const { data: annotationOptions = [], isLoading: isLoadingAnnotations } = useQuery(
        datasetQueries.project.distinct(projectId, 'tags')
    );
    const { data: subjectOptions = [], isLoading: isLoadingSubjects } = useQuery(
        datasetQueries.project.distinct(projectId, 'meta.subject')
    );
    const { data: sessionOptions = [], isLoading: isLoadingSessions } = useQuery(
        datasetQueries.project.distinct(projectId, 'meta.session')
    );

    const datatypeOptions = useMemo(() => {
        if (isLoadingDatatypes) return [];
        const datatypeIds = (project?.stats?.datasets?.datatypes_detail ?? [])
            .map((dt) => getId(dt.type))
            .filter((id): id is string => id !== undefined);
        const options: IDataType[] = [];
        for (const id of datatypeIds) {
            const datatype = datatypesMap?.get(id)?.datatype;
            if (datatype) options.push(datatype);
        }
        return options;
    }, [datatypesMap, project, isLoadingDatatypes]);

    const hasActiveFilters = Object.values(filters).some((value) => !!value);

    const commitField = (field: keyof DataTableFiltersState, value: string | undefined) => {
        updateFilter({ [field]: value });
    };

    const filterSx = {
        flex: '1 1 0',
        minWidth: 0,
        width: '100%',
        ...compactFieldSx,
    };

    return (
        <Box
            sx={{
                display: 'flex',
                flexWrap: 'nowrap',
                alignItems: 'center',
                gap: 2,
                boxSizing: 'border-box',
                width: '100%',
                minWidth: 0,
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    flex: '1.4 1 0',
                    minWidth: 0,
                }}
            >
                <DebouncedFreeSoloFilter
                    label="Subject"
                    options={subjectOptions}
                    loading={isLoadingSubjects}
                    value={filters.subject}
                    onCommit={(subject) => commitField('subject', subject)}
                    sx={filterSx}
                />
                <Typography
                    component="span"
                    color="text.secondary"
                    sx={{ flexShrink: 0, typography: 'body2', lineHeight: 1, userSelect: 'none' }}
                >
                    /
                </Typography>
                <DebouncedFreeSoloFilter
                    label="Session"
                    options={sessionOptions}
                    loading={isLoadingSessions}
                    value={filters.session}
                    onCommit={(session) => commitField('session', session)}
                    sx={filterSx}
                />
            </Box>
            <Autocomplete
                size="small"
                loading={isLoadingDatatypes}
                options={datatypeOptions}
                getOptionLabel={(option) => option.name ?? ''}
                isOptionEqualToValue={(option, value) => option._id === value._id}
                value={datatypeOptions.find((option) => option._id === filters.datatype) ?? null}
                onChange={(_event, value) => commitField('datatype', value?._id)}
                slotProps={{ paper: { sx: { typography: 'data' } } }}
                renderOption={(props: AutocompleteOptionProps, option) => {
                    const { key, ...optionProps } = props;
                    return (
                        <Box key={key} component="li" {...optionProps}>
                            <Datatype
                                supportsGroupAnalysis={option.groupAnalysis}
                                supportsValidation={!!option.validator}
                                name={option.name || ''}
                                useShortName
                                datatypeTags={[]}
                                annotations={[]}
                            />
                        </Box>
                    );
                }}
                renderInput={(params) => <TextField {...params} label="Datatype" />}
                sx={filterSx}
            />
            <Autocomplete
                size="small"
                loading={isLoadingAnnotations}
                options={annotationOptions}
                value={filters.annotations ?? null}
                onChange={(_event, value) => commitField('annotations', value ?? undefined)}
                slotProps={{ paper: { sx: { typography: 'data' } } }}
                renderOption={(props: AutocompleteOptionProps, option) => {
                    const { key, ...optionProps } = props;
                    return (
                        <Box key={key} component="li" sx={{ typography: 'data' }} {...optionProps}>
                            {option}
                        </Box>
                    );
                }}
                renderInput={(params) => <TextField {...params} label="Annotations" />}
                sx={filterSx}
            />
            {hasActiveFilters && (
                <Button
                    size="small"
                    onClick={clearFilters}
                    sx={{ textTransform: 'none', flexShrink: 0, minWidth: 0, px: 1 }}
                >
                    Clear all
                </Button>
            )}
        </Box>
    );
}

const MemoizedDataTableFilters = memo(DataTableFilters);
export default MemoizedDataTableFilters;
