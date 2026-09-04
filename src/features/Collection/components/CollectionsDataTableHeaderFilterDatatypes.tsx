import Datatype from '@/components/Datatype';
import useGetDatasetsForCollection from '@/hooks/useGetDatasetsForCollection';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { IDataType } from '@/models/App.model';
import { IDataset } from '@/models/Dataset.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Column } from '@tanstack/react-table';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

function CollectionsDataTableHeaderFilterDatatypes({ column }: { column: Column<IDataset, unknown> }) {
    const { collectionId } = useParams<{ collectionId: string }>();
    const { data, isLoading: getDatasetIsLoading } = useGetDatasetsForCollection(collectionId);
    const columnFilterValue = column.getFilterValue();
    const { data: datatypesMap, isLoading: getDatatypesMapIsLoading } = useQuery(datatypeQueries.datatypeMap());

    const collectionDatatypesMap = useMemo(() => {
        const distinctDatatypes = new Map<string, IDataType>();
        if (getDatasetIsLoading || getDatatypesMapIsLoading || !data) return distinctDatatypes;

        for (const collectionDataset of data) {
            const entry = datatypesMap?.get(collectionDataset.dataset?.datatype || '');
            const datatype = entry?.datatype;
            if (!datatype?._id) continue;
            distinctDatatypes.set(datatype._id, datatype);
        }

        return distinctDatatypes;
    }, [data, datatypesMap, getDatasetIsLoading, getDatatypesMapIsLoading]);

    const options = useMemo(() => {
        return Array.from(collectionDatatypesMap.values());
    }, [collectionDatatypesMap]);

    const selectedValue = datatypesMap?.get(columnFilterValue as string)?.datatype;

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

export default CollectionsDataTableHeaderFilterDatatypes;
