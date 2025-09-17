import Datatype from '@/components/Datatype';
import { IDatatypeDisplay } from '@/components/DatatypeChakra';
import { IBrainlifeLiteApp, IDataType } from '@/models/App.model';
import { getId } from '@/utils/common';
import { Autocomplete, Box, TextField } from '@mui/material';
import { Column, Table } from '@tanstack/react-table';
import { useMemo } from 'react';

export type IDatatypeDisplayWithId = IDatatypeDisplay & { _id: string };

function AppsTableHeaderFilterDatatypes({
    table,
    column,
}: {
    table: Table<IBrainlifeLiteApp>;
    column: Column<IBrainlifeLiteApp, unknown>;
}) {
    const columnFilterValue = column.getFilterValue();
    const allRows = table.getCoreRowModel().rows;

    const datatypesMap = useMemo(() => {
        const uniqueDatatypes = new Map<string, IDataType>();
        for (const row of allRows) {
            row.original.inputs.forEach((input) => {
                if (input?.datatype) uniqueDatatypes.set(getId(input?.datatype) || '', input?.datatype as IDataType);
            });
            row.original.outputs.forEach((output) => {
                if (output?.datatype) uniqueDatatypes.set(getId(output?.datatype) || '', output?.datatype as IDataType);
            });
        }
        return uniqueDatatypes;
    }, [allRows]);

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

export default AppsTableHeaderFilterDatatypes;
