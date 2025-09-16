import Datatype from '@/components/Datatype';
import { datasetQueries } from '@/hooks/datasetQueries';
import { IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Column } from '@tanstack/react-table';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function DataTableHeaderFilterDatatypes({ column }: { column: Column<IDataset, unknown> }) {
    const { projectId } = useParams<{ projectId: string }>();
    const { data, isLoading: getDatasetIsLoading } = useQuery(datasetQueries.project.id(projectId, undefined));
    const columnFilterValue = column.getFilterValue();

    const datatypesMap = useMemo(() => {
        const distinctDatatypes = new Map<string, IDataType>();
        if (getDatasetIsLoading || !data) return distinctDatatypes;

        for (const dataset of data.datasets) {
            const datatype = dataset.datatype as IDataType;
            if (!datatype._id) continue;
            distinctDatatypes.set(datatype._id, {
                ...datatype,
            });
        }
        return distinctDatatypes;
    }, [data, getDatasetIsLoading]);

    const options = useMemo(() => {
        return Array.from(datatypesMap.values());
    }, [datatypesMap]);

    const selectedValue = datatypesMap.get(columnFilterValue as string);

    return (
        <Box sx={{ padding: '6px' }}>
            <Autocomplete
                size="small"
                options={options}
                value={selectedValue ?? null}
                isOptionEqualToValue={(option, value) => option._id === value._id}
                getOptionLabel={(option) => option?.name || ''}
                onChange={(_, newVal) => column.setFilterValue(newVal?._id)}
                renderOption={(props, option) => {
                    const { key, ...optionProps } = props;
                    return (
                        <Box key={key} component="li" sx={{ fontSize: '12px' }} {...optionProps}>
                            <Datatype
                                name={option?.name || ''}
                                useShortName
                                displayMode="single-line-ellipses"
                                datatypeTags={[]}
                                annotations={[]}
                            />
                        </Box>
                    );
                }}
                slotProps={{ paper: { sx: { fontSize: '12px' } } }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder="filter..."
                        value={selectedValue?.name}
                        size="small"
                        slotProps={{
                            input: {
                                sx: { fontSize: '12px', minWidth: '180px' },
                                ...params.InputProps,
                            },
                            inputLabel: params.InputLabelProps,
                        }}
                    />
                )}
            />
        </Box>
    );
}

export default DataTableHeaderFilterDatatypes;
