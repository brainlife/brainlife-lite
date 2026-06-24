import axiosInstance from '@/axios.config';
import AvatarApp from '@/components/AvatarApp';
import { IApp } from '@/models/App.model';
import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';

async function searchAppsByName(query: string, ignoreAppId: string | undefined) {
    if (!query.trim()) return [];
    const res = await axiosInstance.get<{ count: number; apps: IApp[] }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}app?`,
        {
            params: {
                find: JSON.stringify({
                    name: { $regex: query, $options: 'i' },
                    ...(ignoreAppId ? { _id: { $ne: ignoreAppId } } : {}),
                }),
                limit: 20,
            },
        }
    );
    return res.data.apps ?? [];
}

function AppDeprecatedBySearch({
    currentAppId,
    value,
    onChange,
}: {
    currentAppId: string;
    value: IApp | string | undefined;
    onChange: (app: IApp | null) => void;
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const { data: searchResults = [], isLoading } = useQuery({
        queryKey: ['app-search', searchQuery, currentAppId],
        queryFn: () => searchAppsByName(searchQuery, currentAppId),
        enabled: searchQuery.trim().length >= 2,
    });

    const selectedApp = useMemo(() => {
        if (!value) return null;
        if (typeof value === 'object') return value;
        return searchResults.find((app) => app._id === value) ?? null;
    }, [searchResults, value]);

    const options = useMemo(() => {
        if (selectedApp && !searchResults.some((app) => app._id === selectedApp._id)) {
            return [selectedApp, ...searchResults];
        }
        return searchResults;
    }, [searchResults, selectedApp]);

    return (
        <Box>
            <Autocomplete
                loading={isLoading}
                options={options}
                value={selectedApp}
                inputValue={searchQuery}
                onInputChange={(_, newInputValue) => setSearchQuery(newInputValue)}
                isOptionEqualToValue={(option, selected) => option._id === selected._id}
                getOptionLabel={(option) => option.name}
                onChange={(_, newValue) => onChange(newValue)}
                renderOption={(props, option) => {
                    const { key, ...optionProps } = props;
                    return (
                        <Box
                            key={key}
                            component="li"
                            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                            {...optionProps}
                        >
                            <AvatarApp avatar={option.avatar} appId={option._id} sx={{ width: 24, height: 24 }} />
                            <Typography variant="body2">{option.name}</Typography>
                        </Box>
                    );
                }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder="Search app by name"
                        helperText="This app has been deprecated by the following app."
                    />
                )}
            />
            {selectedApp && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <AvatarApp avatar={selectedApp.avatar} appId={selectedApp._id} sx={{ width: 28, height: 28 }} />
                    <Typography variant="body2">{selectedApp.name}</Typography>
                </Box>
            )}
        </Box>
    );
}

export default AppDeprecatedBySearch;
