import Datatype from '@/domains/datatype/Datatype';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/app/App.model';
import { ICollection } from '@/domains/collection/Collection.model';
import { Autocomplete, Box, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Column, Table } from '@tanstack/react-table';
import { useMemo } from 'react';

function CollectionsTableHeaderFilterDatatypes({
    table,
    column,
}: {
    table: Table<ICollection>;
    column: Column<ICollection, unknown>;
}) {
    const columnFilterValue = column.getFilterValue();
    const allRows = table.getCoreRowModel().rows;
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());

    const options = useMemo(() => {
        if (isLoading || !datatypesMap) return [];

        const distinctDatatypes = new Map<string, IDataType>();

        for (const collection of allRows) {
            Object.keys(collection.original.stats?.datatypes || {}).forEach((datatypeId) => {
                const entry = datatypesMap.get(datatypeId);
                const datatype = entry?.datatype;
                if (!datatype?._id) return;

                distinctDatatypes.set(datatype._id, datatype);
            });
        }

        return Array.from(distinctDatatypes).map(([, dataset]) => {
            return dataset;
        });
    }, [allRows, datatypesMap, isLoading]);

    const selectedValue = datatypesMap?.get(columnFilterValue as string)?.datatype;

    return (
        <Box sx={{ padding: '6px' }}>
            <Autocomplete
                size="small"
                options={options}
                loading={isLoading}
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

export default CollectionsTableHeaderFilterDatatypes;
