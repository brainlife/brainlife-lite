import { IDataType } from './Datatype.model';
import { formatDatatypeToShortName, legacyBrainlifeStringToColor } from './datatypeDisplay';
import { Autocomplete, Box, TextField } from '@mui/material';
import Datatype, { CHIP_STYLES } from './Datatype';
import DatatypeOutlineChip from './DatatypeOutlineChip';
import type { AutocompleteOptionProps } from '@/ui/autocompleteOption';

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
            renderValue={(selectedDatatypes) =>
                selectedDatatypes.map((option, index) => (
                    <DatatypeOutlineChip
                        key={option._id}
                        label={formatDatatypeToShortName(option.name || '')}
                        title={option.name}
                        color={legacyBrainlifeStringToColor(option.name || '')}
                        chipStyle={CHIP_STYLES.md}
                        onDelete={() =>
                            onChange(selectedDatatypes.filter((_, selectedIndex) => selectedIndex !== index))
                        }
                    />
                ))
            }
            renderOption={(props: AutocompleteOptionProps, option) => {
                const { key, ...optionProps } = props;
                return (
                    <Box key={key} component="li" {...optionProps}>
                        <Datatype
                            name={option.name || ''}
                            size="sm"
                            useShortName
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
