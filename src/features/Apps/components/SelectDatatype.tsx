import Datatype from '@/domains/datatype/Datatype';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { IDataType } from '@/domains/app/App.model';
import { getId } from '@/lib/common';
import { Autocomplete, Box, TextField } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

function SelectDatatype({
    value,
    onChange,
    size = 'small',
    error = false,
    label,
    placeholder = 'Select datatype',
}: {
    value: IDataType | string | undefined;
    onChange: (datatype: IDataType | null) => void;
    size?: 'small' | 'medium';
    error?: boolean;
    label?: string;
    placeholder?: string;
}) {
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());

    const options = useMemo(() => {
        if (!datatypesMap) return [];
        return Array.from(datatypesMap.values())
            .map((entry) => entry.datatype)
            .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }, [datatypesMap]);

    const selectedValue = useMemo(() => {
        if (!value) return null;
        if (typeof value === 'object') return value;
        return datatypesMap?.get(value)?.datatype ?? null;
    }, [datatypesMap, value]);

    return (
        <Autocomplete
            fullWidth
            size={size}
            loading={isLoading}
            options={options}
            value={selectedValue}
            isOptionEqualToValue={(option, selected) => getId(option) === getId(selected)}
            getOptionLabel={(option) => option?.name || ''}
            onChange={(_, newValue) => onChange(newValue)}
            renderOption={(props, option) => {
                const { key, ...optionProps } = props;
                return (
                    <Box key={key} component="li" {...optionProps}>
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
            renderInput={(params) => <TextField {...params} label={label} error={!!error} placeholder={placeholder} />}
        />
    );
}

export default SelectDatatype;
