import Datatype from '@/domains/datatype/Datatype';
import useGetDataladCollections from '@/domains/collection/useGetDataladCollections';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/app/App.model';
import { ICollection } from '@/domains/collection/Collection.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Column } from '@tanstack/react-table';
import { useMemo } from 'react';

function CollectionsTableFilterDatatypes({ column }: { column: Column<ICollection, unknown> }) {
    const { data: collections, isLoading: getCollectionsIsLoading } = useGetDataladCollections();
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());

    const options = useMemo(() => {
        if (getCollectionsIsLoading || isLoading || !collections) return [];

        const distinctDatatypes = new Map<string, IDataType>();

        for (const collection of collections) {
            Object.keys(collection.stats?.datatypes || {}).forEach((datatypeId) => {
                const entry = datatypesMap?.get(datatypeId);
                const datatype = entry?.datatype;
                if (!datatype?._id) return;
                distinctDatatypes.set(datatype._id, datatype);
            });
        }
        return Array.from(distinctDatatypes.values());
    }, [collections, datatypesMap, getCollectionsIsLoading, isLoading]);

    const selectedValue = datatypesMap?.get(column.getFilterValue() as string)?.datatype;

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
