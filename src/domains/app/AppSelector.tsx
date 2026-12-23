import { IApp } from '@/domains/app/App.model';
import { getAppLabel } from '@/domains/app/AppSelector.helpers';
import { getId } from '@/lib/mongoId';
import { Autocomplete, Box, Chip, Stack, TextField, Typography } from '@mui/material';
import { lineClampSx } from '@/ui/sx.helpers';
import type { AutocompleteOptionProps } from '@/ui/autocompleteOption';

function AppSelector({
    options,
    value,
    isLoading = false,
    onChange,
    label = 'Apps',
    size = 'medium',
    limitTags,
}: {
    options: IApp[];
    value: IApp[];
    isLoading?: boolean;
    onChange: (apps: IApp[]) => void;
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
            onChange={(_, apps) => onChange(apps)}
            getOptionLabel={getAppLabel}
            isOptionEqualToValue={(option, selected) => option._id === selected._id}
            filterOptions={(filterableOptions, { inputValue }) => {
                const query = inputValue.trim().toLowerCase();
                if (!query) return filterableOptions;

                return filterableOptions.filter((app) => {
                    const searchableText = `${app.name?.toLowerCase() ?? ''}${app.desc?.toLowerCase() ?? ''}`;
                    return searchableText.includes(query);
                });
            }}
            renderValue={(selectedApps, getItemProps) =>
                selectedApps.map((app, index) => (
                    <Chip {...getItemProps({ index })} key={app._id} size="small" label={getAppLabel(app)} />
                ))
            }
            renderOption={(props: AutocompleteOptionProps, app) => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars -- the MUI-provided `key` is pulled out so it is not spread into the JSX; `appId` is used as the key instead
                const { key, ...optionProps } = props;
                const appId = getId(app);
                return (
                    <Box key={appId} component="li" {...optionProps} width="100%" minWidth={0}>
                        <Stack width="100%" py={0.5}>
                            <Typography variant="caption">{app.name}</Typography>
                            {app.desc && (
                                <Typography sx={lineClampSx(2)} variant="caption" color="text.secondary">
                                    {app.desc}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                );
            }}
            renderInput={(params) => <TextField {...params} label={label} placeholder="Filter..." />}
        />
    );
}

export default AppSelector;
