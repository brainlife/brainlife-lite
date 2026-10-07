import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { IDataType } from '@/models/App.model';
import { Alert, Box, Checkbox, FormControlLabel, InputAdornment, Stack, Typography } from '@mui/material';
import { Search } from 'lucide-react';
import { ReactNode } from 'react';
import DatatypeListItem from './DatatypeListItem';
import DatatypesPageSkeleton from './DatatypesPageSkeleton';
import useDatatypesFilter from '../hooks/useDatatypesFilter';

type DatatypesListViewProps = {
    title: string;
    description: string;
    datatypes: IDataType[];
    isLoading: boolean;
    isError: boolean;
    emptyListMessage: string;
    headerAction?: ReactNode;
};

function DatatypesListView({
    title,
    description,
    datatypes,
    isLoading,
    isError,
    emptyListMessage,
    headerAction,
}: DatatypesListViewProps) {
    const {
        nameSearch,
        setNameSearch,
        filterByValidation,
        setFilterByValidation,
        filterByJupyterNotebooks,
        setFilterByJupyterNotebooks,
        sortedDatatypes,
        filteredDatatypes,
    } = useDatatypesFilter(datatypes);

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Box sx={{ mb: 4 }}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        mb: 1,
                    }}
                >
                    <Typography variant="h5" color="section.datatypes" fontWeight={700}>
                        {title}
                    </Typography>
                    {headerAction}
                </Box>
                <Typography variant="body1" color="section.datatypes" sx={{ lineHeight: 1.7 }}>
                    {description}
                </Typography>
            </Box>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    There was an error loading datatypes. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Stack spacing={3}>
                    <Stack spacing={1}>
                        <InputDebounced
                            fullWidth
                            debounceMs={250}
                            value={nameSearch}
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
                            <FormControlLabel
                                sx={{ m: 0, gap: 0.5 }}
                                control={
                                    <Checkbox
                                        size="small"
                                        sx={{
                                            p: 0.25,
                                            color: 'section.datatypes',
                                            '&.Mui-checked': { color: 'section.datatypes' },
                                        }}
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
                                        sx={{
                                            p: 0.25,
                                            color: 'section.datatypes',
                                            '&.Mui-checked': { color: 'section.datatypes' },
                                        }}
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

                    {isLoading && <DatatypesPageSkeleton />}

                    {!isLoading && filteredDatatypes.length === 0 && (
                        <Alert severity="info">
                            {sortedDatatypes.length === 0
                                ? emptyListMessage
                                : 'No datatypes match your search or filters.'}
                        </Alert>
                    )}

                    {!isLoading && filteredDatatypes.length > 0 && (
                        <Stack spacing={2}>
                            {filteredDatatypes.map((datatype) => (
                                <DatatypeListItem key={datatype._id} datatype={datatype} />
                            ))}
                        </Stack>
                    )}
                </Stack>
            )}
        </Box>
    );
}

export default DatatypesListView;
