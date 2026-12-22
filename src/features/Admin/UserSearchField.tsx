import { getUserLabel } from '@/domains/user/UsersSelector.helpers';
import { IBrainlifeLiteProfile, queryUsers } from '@/domains/user/userQueries';
import { Autocomplete, Box, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { AutocompleteOptionProps } from '@/ui/autocompleteOption';

/** Server-side (regex) user search, single-select. Shared by the Admin tabs. */
export function UserSearchField({
    value,
    onChange,
    label,
    placeholder = 'Search by name, email, or user id...',
    disabled = false,
    loading = false,
}: {
    value: IBrainlifeLiteProfile | null;
    onChange: (user: IBrainlifeLiteProfile | null) => void;
    label: string;
    placeholder?: string;
    disabled?: boolean;
    loading?: boolean;
}) {
    const [inputValue, setInputValue] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');

    useEffect(() => {
        const timeoutId = window.setTimeout(() => setDebouncedQuery(inputValue.trim()), 250);
        return () => window.clearTimeout(timeoutId);
    }, [inputValue]);

    const { data: usersData, isFetching } = useQuery({
        queryKey: ['admin', 'user-search', debouncedQuery],
        queryFn: () => {
            const findClauses: object[] = [
                { fullname: { $regex: debouncedQuery, $options: 'i' } },
                { email: { $regex: debouncedQuery, $options: 'i' } },
            ];
            // `sub` is a numeric indexed field — exact-match when the query is all digits
            if (/^\d+$/.test(debouncedQuery)) {
                findClauses.push({ sub: Number(debouncedQuery) });
            }
            return queryUsers({ find: JSON.stringify({ $or: findClauses }), limit: 50 });
        },
        enabled: debouncedQuery.length > 0,
    });

    return (
        <Autocomplete
            size="small"
            loading={isFetching || loading}
            disabled={disabled}
            options={debouncedQuery.length > 0 ? usersData?.profiles ?? [] : []}
            value={value}
            inputValue={inputValue}
            onInputChange={(_, v, reason) => {
                // When searching-only (no selection), keep typed text on dropdown reset.
                if (reason === 'reset' && !value) return;
                setInputValue(v);
            }}
            onChange={(_, user) => onChange(user)}
            getOptionLabel={getUserLabel}
            isOptionEqualToValue={(option, selected) =>
                (option.sub?.toString() ?? '') === (selected.sub?.toString() ?? '')
            }
            filterOptions={(options) => options}
            noOptionsText={debouncedQuery.length > 0 ? 'No users found' : 'Type to search users'}
            renderOption={(props: AutocompleteOptionProps, user) => {
                const { key, ...optionProps } = props;
                return (
                    <Box key={key} component="li" {...optionProps} width="100%" minWidth={0}>
                        <Stack width="100%">
                            <Typography variant="body2" noWrap>
                                {user.fullname ?? user.username}
                            </Typography>
                            {user.email && (
                                <Typography variant="body2" color="text.secondary" noWrap>
                                    {user.email}
                                </Typography>
                            )}
                            {user.sub != null && (
                                <Typography variant="body2" color="text.secondary" noWrap>
                                    User Sub: {user.sub}
                                </Typography>
                            )}
                        </Stack>
                    </Box>
                );
            }}
            // Same look as the catalog search fields: small, search icon, placeholder only (label kept for screen readers)
            renderInput={(params) => (
                <TextField
                    {...params}
                    placeholder={placeholder}
                    slotProps={{
                        htmlInput: { ...params.inputProps, 'aria-label': label },
                        input: {
                            ...params.InputProps,
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            )}
        />
    );
}
