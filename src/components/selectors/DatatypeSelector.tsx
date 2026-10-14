import Datatype from '@/components/Datatype';
import DatatypeChip from '@/components/DatatypeChips';
import { IDataType } from '@/models/App.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Autocomplete, Box, TextField } from '@mui/material';

function DatatypeSelector({
    options,
    value,
    isLoading = false,
    onChange,
    label = 'Datatypes',
    size = 'medium',
    limitTags,
}: {
    options: IDataType[];
    value: IDataType[];
    isLoading?: boolean;
    onChange: (datatypes: IDataType[]) => void;
    label?: string;
    size?: 'small' | 'medium';
    limitTags?: number;
}) {
    return (
        <Autocomplete
            multiple
            size={size}
            limitTags={limitTags}
            loading={isLoading}
            options={options}
            value={value}
            onChange={(_, datatypes) => onChange(datatypes)}
            getOptionLabel={(option) => option.name ?? ''}
            isOptionEqualToValue={(option, selected) => (option._id ?? '') === (selected._id ?? '')}
            filterOptions={(filterableOptions, { inputValue }) => {
                const query = inputValue.trim().toLowerCase();
                if (!query) return filterableOptions;

                return filterableOptions.filter((option) => {
                    const searchableText = `${option.name?.toLowerCase() ?? ''}${option.desc?.toLowerCase() ?? ''}`;
                    return searchableText.includes(query);
                });
            }}
            renderValue={(selectedDatatypes, getItemProps) =>
                selectedDatatypes.map((option, index) => (
                    <DatatypeChip
                        key={option._id}
                        textContent={formatDatatypeToShortName(option.name || '')}
                        displayMode="single-line-all"
                        variant="filled"
                        datatypeTagStyles={{
                            fontSize: 10,
                            height: 16,
                            padding: 2,
                            margin: 2,
                        }}
                        deleteIconSize={14}
                        onDelete={() => getItemProps({ index }).onDelete?.({} as React.SyntheticEvent<Element, Event>)}
                    />
                ))
            }
            renderOption={(props, option) => {
                const { key, ...optionProps } = props;
                return (
                    <Box key={key} component="li" {...optionProps}>
                        <Datatype
                            name={option.name || ''}
                            useShortName
                            displayMode="single-line-all"
                            supportsGroupAnalysis={option.groupAnalysis}
                            supportsValidation={!!option.validator}
                            datatypeTags={[]}
                            annotations={[]}
                        />
                    </Box>
                );
            }}
            renderInput={(params) => <TextField {...params} label={label} placeholder="Filter..." />}
        />
    );
}

export default DatatypeSelector;
