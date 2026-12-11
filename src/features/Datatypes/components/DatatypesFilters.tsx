import InputDebounced from '@/components/InputDebounced';
import UsersSelector from '@/components/selectors/UsersSelector';
import { IBrainlifeLiteProfile } from '@/domains/user/userQueries';
import { Box, Checkbox, FormControlLabel, InputAdornment, Stack, Typography } from '@mui/material';
import { Search } from 'lucide-react';

function DatatypesFilters({
    nameSearch,
    setNameSearch,
    selectedUsers,
    setSelectedUsers,
    adminIds,
    filterByValidation,
    setFilterByValidation,
    filterByJupyterNotebooks,
    setFilterByJupyterNotebooks,
}: {
    nameSearch: string;
    setNameSearch: (nameSearch: string) => void;
    selectedUsers: IBrainlifeLiteProfile[];
    setSelectedUsers: (users: IBrainlifeLiteProfile[]) => void;
    adminIds: string[];
    filterByValidation: boolean;
    setFilterByValidation: (filterByValidation: boolean) => void;
    filterByJupyterNotebooks: boolean;
    setFilterByJupyterNotebooks: (filterByJupyterNotebooks: boolean) => void;
}) {
    return (
        <Stack spacing={1}>
            <InputDebounced
                fullWidth
                debounceMs={250}
                value={nameSearch}
                size="small"
                onDebouncedChange={setNameSearch}
                placeholder="Search by name or description..."
                slotProps={{
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={18} />
                            </InputAdornment>
                        ),
                    },
                }}
            />

            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
                <Box sx={{ width: { xs: '100%', sm: 320 } }}>
                    <UsersSelector
                        size="small"
                        limitTags={1}
                        placeholder="Users"
                        selectedUsers={selectedUsers}
                        userIds={adminIds}
                        filterSelectedOptions={false}
                        onSelectedUsersChange={setSelectedUsers}
                    />
                </Box>
                <FormControlLabel
                    sx={{ m: 0, gap: 0.5 }}
                    control={
                        <Checkbox
                            size="small"
                            sx={{ p: 0.25 }}
                            checked={filterByValidation}
                            onChange={(_, checked) => setFilterByValidation(checked)}
                        />
                    }
                    label={
                        <Typography variant="body2" color="text.secondary">
                            Supports validation
                        </Typography>
                    }
                />
                <FormControlLabel
                    sx={{ m: 0, gap: 0.5 }}
                    control={
                        <Checkbox
                            size="small"
                            sx={{ p: 0.25 }}
                            checked={filterByJupyterNotebooks}
                            onChange={(_, checked) => setFilterByJupyterNotebooks(checked)}
                        />
                    }
                    label={
                        <Typography variant="body2" color="text.secondary">
                            Supports Jupyter notebooks
                        </Typography>
                    }
                />
            </Box>
        </Stack>
    );
}

export default DatatypesFilters;
