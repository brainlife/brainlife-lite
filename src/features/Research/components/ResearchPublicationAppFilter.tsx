import { IApp } from '@/models/App.model';
import { Autocomplete, Box, Chip, Stack, TextField, Typography } from '@mui/material';
import { getResearchAppLabel } from '../hooks/useSearchPublications.helpers';
import { getId } from '@/utils/common';

function ResearchPublicationAppFilter({
    options,
    value,
    isLoading = false,
    onChange,
}: {
    options: IApp[];
    value: IApp[];
    isLoading?: boolean;
    onChange: (apps: IApp[]) => void;
}) {
    return (
        <Autocomplete
            multiple
            size="medium"
            loading={isLoading}
            options={options}
            value={value}
            onChange={(_, apps) => onChange(apps)}
            getOptionLabel={getResearchAppLabel}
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
                    <Chip {...getItemProps({ index })} key={app._id} size="small" label={getResearchAppLabel(app)} />
                ))
            }
            renderOption={(props, app) => {
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { key, ...optionProps } = props;
                const appId = getId(app);
                return (
                    <Box key={appId} component="li" {...optionProps} width="100%" minWidth={0}>
                        <Stack width="100%" py={1}>
                            <Typography variant="body1" fontWeight="bold">
                                {app.name}
                            </Typography>
                            {app.desc && (
                                <Typography variant="body2" color="text.secondary" className="line-clamp-2">
                                    {app.desc}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                );
            }}
            renderInput={(params) => <TextField {...params} label="Apps" placeholder="Filter..." />}
        />
    );
}

export default ResearchPublicationAppFilter;
