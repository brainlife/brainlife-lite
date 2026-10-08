import AppRoutesStyles from '@/AppRoutes.styles';
import InputDebounced from '@/components/InputDebounced';
import { IDataType } from '@/models/App.model';
import {
    Alert,
    Box,
    Checkbox,
    Divider,
    FormControlLabel,
    InputAdornment,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { Search } from 'lucide-react';
import useDatatypesFilter from '../hooks/useDatatypesFilter';
import DatatypeListItem from './DatatypeListItem';
import DatatypesPageSkeleton from './DatatypesPageSkeleton';

type DatatypesListViewProps = {
    title: string;
    description: string;
    datatypes: IDataType[];
    isLoading: boolean;
    isError: boolean;
    emptyListMessage: string;
};

function DatatypesListView({
    title,
    description,
    datatypes,
    isLoading,
    isError,
    emptyListMessage,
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
        <Box margin={AppRoutesStyles.margin} sx={AppRoutesStyles.padding}>
            <Stack sx={{ mb: 2 }}>
                <Typography variant="h5" color="primary.main" sx={{ mb: 1 }}>
                    {title}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                    {description}
                </Typography>
            </Stack>

            {isError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    There was an error loading datatypes. Please refresh the page or try again later.
                </Alert>
            )}

            {!isError && (
                <Stack spacing={2}>
                    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 } }}>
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
                    </Paper>

                    {isLoading && <DatatypesPageSkeleton />}

                    {!isLoading && filteredDatatypes.length === 0 && (
                        <Alert severity="info">
                            {sortedDatatypes.length === 0
                                ? emptyListMessage
                                : 'No datatypes match your search or filters.'}
                        </Alert>
                    )}

                    {!isLoading && filteredDatatypes.length > 0 && (
                        <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, overflow: 'hidden' }}>
                            <Stack divider={<Divider sx={{ borderColor: 'divider', opacity: 0.4 }} />}>
                                {filteredDatatypes.map((datatype) => (
                                    <DatatypeListItem key={datatype._id} datatype={datatype} />
                                ))}
                            </Stack>
                        </Paper>
                    )}
                </Stack>
            )}
        </Box>
    );
}

export default DatatypesListView;
