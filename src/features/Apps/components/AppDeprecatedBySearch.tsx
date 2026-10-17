import { appQueries } from '@/hooks/appQueries';
import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useEffect } from 'react';

const SEARCH_DEBOUNCE_MS = 500;

function AppDeprecatedBySearch({
    currentAppId,
    value,
    onChange,
}: {
    currentAppId: string;
    value: string | undefined;
    onChange: (appId: string | undefined) => void;
}) {
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedSearchQuery(searchQuery), SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [searchQuery]);

    const { data: fetchedApp } = useQuery(appQueries.detail(value));
    const { data: searchResults = [], isFetching } = useQuery(
        appQueries.searchByName(debouncedSearchQuery, currentAppId)
    );
    const isSearchPending = searchQuery.trim() !== debouncedSearchQuery.trim();

    const selectedApp = useMemo(() => {
        if (!value) return null;
        return fetchedApp ?? searchResults.find((app) => app._id === value) ?? null;
    }, [fetchedApp, searchResults, value]);

    const options = useMemo(() => {
        if (selectedApp && !searchResults.some((app) => app._id === selectedApp._id)) {
            return [selectedApp, ...searchResults];
        }
        return searchResults;
    }, [searchResults, selectedApp]);

    const noOptionsText = searchQuery.trim() ? 'No options' : 'Type to search for an app';

    return (
        <Box>
            <Autocomplete
                loading={isFetching || isSearchPending}
                options={options}
                value={selectedApp}
                inputValue={searchQuery}
                onInputChange={(_, newInputValue) => setSearchQuery(newInputValue)}
                isOptionEqualToValue={(option, selected) => option._id === selected._id}
                getOptionLabel={(option) => option.name}
                onChange={(_, newValue) => onChange(newValue?._id)}
                noOptionsText={noOptionsText}
                renderOption={(props, option) => {
                    const { key, ...optionProps } = props;
                    return (
                        <Box
                            key={key}
                            component="li"
                            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                            {...optionProps}
                        >
                            <AvatarBrainlife
                                {...option}
                                avatarProps={{
                                    sx: { width: 24, height: 24 },
                                }}
                            />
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
                    <AvatarBrainlife
                        {...selectedApp}
                        avatarProps={{
                            sx: { width: 28, height: 28 },
                        }}
                    />
                    <Typography variant="body2">{selectedApp.name}</Typography>
                </Box>
            )}
        </Box>
    );
}

export default AppDeprecatedBySearch;
