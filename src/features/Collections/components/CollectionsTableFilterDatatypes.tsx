import Datatype from '@/components/Datatype';
import useGetDataladCollections from '@/hooks/useGetDataladCollections';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { IDataType } from '@/models/App.model';
import { ICollection } from '@/models/Collection.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { Column } from '@tanstack/react-table';
import { useMemo } from 'react';

function CollectionsTableFilterDatatypes({ column }: { column: Column<ICollection, unknown> }) {
    const { data: collections, isLoading: getCollectionsIsLoading } = useGetDataladCollections();
    const { data: datatypesMap, isLoading } = useGetDatatypesMap();

    const options = useMemo(() => {
        if (getCollectionsIsLoading || isLoading || !collections) return [];

        const distinctDatatypes = new Map<string, IDataType>();

        for (const collection of collections) {
            Object.keys(collection.stats?.datatypes || {}).forEach((datatypeId) => {
                const datatype = datatypesMap?.get(datatypeId);
                if (!datatype || !datatype._id) return;
                distinctDatatypes.set(datatype._id, {
                    ...datatype,
                });
            });
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        return Array.from(distinctDatatypes).map(([_, dataset]) => {
            return dataset;
        });
    }, [collections, datatypesMap, getCollectionsIsLoading, isLoading]);

    const selectedValue = datatypesMap?.get(column.getFilterValue() as string);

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
                        placeholder="filter by app..."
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

export default CollectionsTableFilterDatatypes;
