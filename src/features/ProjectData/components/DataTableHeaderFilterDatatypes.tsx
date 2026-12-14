import Datatype from '@/domains/datatype/Datatype';
import { datasetQueries } from '@/domains/dataset/datasetQueries';
import { IDataType } from '@/domains/app/App.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import type { DataTableColumn } from '../hooks/useDataTableState';

function DataTableHeaderFilterDatatypes({ column }: { column: DataTableColumn }) {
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
                        <Box key={key} component="li" sx={{ typography: 'data' }} {...optionProps}>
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
                slotProps={{ paper: { sx: { typography: 'data' } } }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder="filter..."
                        value={selectedValue?.name}
                        size="small"
                        slotProps={{
                            input: {
                                sx: { minWidth: '180px' },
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
