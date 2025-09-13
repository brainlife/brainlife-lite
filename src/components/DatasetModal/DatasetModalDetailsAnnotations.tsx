import useGetDatasetTagsInProjectByProjectId from '@/hooks/useGetAllDatasetTagsInProjectByProjectId';
import { Autocomplete, Box, createFilterOptions, TextField, Typography } from '@mui/material';
import { XIcon } from 'lucide-react';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

interface IAnnotation {
    inputValue?: string;
    title: string;
}

const filter = createFilterOptions<IAnnotation>();

function DatasetModalDetailsAnnotations({
    annotations,
    onChange,
}: {
    annotations: string[];
    onChange: (annotations: string[]) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading } = useGetDatasetTagsInProjectByProjectId(projectId);
    const autocompleteValues: IAnnotation[] = useMemo(() => {
        return annotations.map((a) => ({ title: a }));
    }, [annotations]);

    const autoCompleteOptions: IAnnotation[] = useMemo(() => {
        return data?.map((d) => ({ title: d })) || [];
    }, [data]);

    return (
        <Autocomplete
            fullWidth
            clearIcon={null}
            size="small"
            multiple
            loading={isLoading}
            value={autocompleteValues}
            options={autoCompleteOptions}
            getOptionLabel={(option) => {
                return option.title;
            }}
            isOptionEqualToValue={(a, b) => a.title === b.title}
            onChange={(_, value) => {
                onChange(value.map((v) => (v.inputValue ? v.inputValue : v.title)));
            }}
            filterOptions={(options, params) => {
                const filtered = filter(options, params);

                if (params.inputValue !== '') {
                    filtered.push({
                        inputValue: params.inputValue,
                        title: `Add "${params.inputValue}"`,
                    });
                }

                return filtered;
            }}
            renderOption={(props, option) => (
                <li {...props} style={{ fontSize: '12px' }}>
                    {option.title}
                </li>
            )}
            renderValue={(values, getItemProps) => (
                <Box sx={{ display: 'flex' }}>
                    {values.map(({ title }, index) => (
                        <Typography
                            key={title}
                            variant="body2"
                            sx={{
                                wordBreak: 'break-word',
                                display: 'flex',
                                alignItems: 'center',
                                color: 'info.main',
                                borderRadius: '4px',
                                border: '1px solid',
                                borderColor: 'info.main',
                                height: `14px`,
                                padding: `3px`,
                                lineHeight: 'normal',
                                fontSize: `10px`,
                                margin: `2px`,
                            }}
                        >
                            {title}
                            <XIcon
                                size={14}
                                style={{ marginLeft: '4px', cursor: 'pointer' }}
                                color="gray"
                                onClick={getItemProps({ index }).onDelete}
                            />
                        </Typography>
                    ))}
                </Box>
            )}
            renderInput={(params) => (
                <TextField
                    {...params}
                    slotProps={{ input: { ...params.InputProps, sx: { fontSize: '12px' } } }}
                    placeholder="Add annotations"
                    size="small"
                    sx={{ padding: 0 }}
                />
            )}
        />
    );
}

export default DatasetModalDetailsAnnotations;
