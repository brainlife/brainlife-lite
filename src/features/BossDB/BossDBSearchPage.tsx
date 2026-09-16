import AppRoutesStyles from '@/AppRoutes.styles';
import PaginationBar from '@/components/PaginationBar';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { IBossDBCollection } from '@/models/BossDB.model';
import {
    Alert,
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Skeleton,
    TablePagination,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import BossDBPageListItem from './components/BossDBPageListItem';

type BossDBOrdering = 'name' | '-name' | 'id' | '-id' | 'date' | '-date' | 'publications' | '-publications';

const BOSSDB_SORT_OPTIONS: { value: BossDBOrdering; label: string }[] = [
    { value: '-date', label: 'Date (newest)' },
    { value: 'date', label: 'Date (oldest)' },
    { value: 'name', label: 'Name (A - Z)' },
    { value: '-name', label: 'Name (Z - A)' },
    { value: 'id', label: 'ID (ascending)' },
    { value: '-id', label: 'ID (descending)' },
    { value: '-publications', label: 'Most publications' },
    { value: 'publications', label: 'Least publications' },
];

function BossDBLoadingSkeleton() {
    return (
        <Paper variant="outlined" sx={{ p: 2, mb: 1, borderRadius: 0, display: 'flex', alignItems: 'center' }}>
            <Box sx={{ mr: 3, display: 'flex', justifyContent: 'center', alignItems: 'center', width: 48, height: 48 }}>
                <Skeleton variant="circular" width={48} height={48} />
            </Box>
            <Box sx={{ flexGrow: 1 }}>
                <Skeleton height={24} width="40%" sx={{ mb: 1 }} />
                <Skeleton height={16} width="25%" sx={{ mb: 1 }} />
                <Skeleton height={16} width="60%" />
            </Box>
            <Box sx={{ minWidth: 200, width: 200, ml: 2 }}>
                <Skeleton height={18} width="80%" sx={{ mb: 1 }} />
                <Skeleton height={18} width="60%" />
            </Box>
        </Paper>
    );
}

function collectionSearchText(collection: IBossDBCollection) {
    return [collection.name, collection.blurb, collection.id, ...collection.species, ...collection.tags]
        .map((value) => (typeof value === 'string' ? value : JSON.stringify(value)))
        .join(' ')
        .toLowerCase();
}

function compareCollections(a: IBossDBCollection, b: IBossDBCollection, ordering: BossDBOrdering) {
    const descending = ordering.startsWith('-');
    const field = (descending ? ordering.slice(1) : ordering) as 'name' | 'id' | 'date' | 'publications';
    const direction = descending ? -1 : 1;

    if (field === 'publications') {
        return (a.publications.length - b.publications.length) * direction;
    }
    if (field === 'date') {
        return (new Date(a.date).getTime() - new Date(b.date).getTime()) * direction;
    }

    return a[field].localeCompare(b[field], undefined, { numeric: true, sensitivity: 'base' }) * direction;
}

function BossDBSearchPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [request, setRequest] = useState<{
        search: string;
        page: number;
        pageSize: number;
        ordering: BossDBOrdering;
    }>({ search: '', page: 1, pageSize: 10, ordering: '-date' });
    const { data, isLoading, isError, isFetching } = useQuery(bossDBQueries.list());

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setRequest((previous) =>
                previous.search === searchTerm.trim() ? previous : { ...previous, search: searchTerm.trim(), page: 1 }
            );
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchTerm]);

    const filteredCollections = useMemo(() => {
        const query = request.search.toLowerCase();
        const matches = (data ?? []).filter((collection) => !query || collectionSearchText(collection).includes(query));
        return [...matches].sort((a, b) => compareCollections(a, b, request.ordering));
    }, [data, request.ordering, request.search]);

    const currentPage = request.page;
    const itemsPerPage = request.pageSize;
    const totalItems = filteredCollections.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedCollections = filteredCollections.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handlePageChange = (_event: unknown, page: number) => {
        setRequest((previous) => ({ ...previous, page }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        setRequest((previous) => ({ ...previous, pageSize: newItemsPerPage, page: 1 }));
    };

    const handleOrderingChange = (ordering: BossDBOrdering) => {
        setRequest((previous) => (previous.ordering === ordering ? previous : { ...previous, ordering, page: 1 }));
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                BossDB Archive
            </Typography>
            <Box sx={{ mt: 3 }}>
                <Box
                    sx={{
                        display: 'flex',
                        gap: 2,
                        alignItems: 'center',
                        mb: 1,
                        flexWrap: { xs: 'wrap', sm: 'nowrap' },
                    }}
                >
                    <TextField
                        fullWidth
                        size="small"
                        variant="outlined"
                        placeholder="Search BossDB collections"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <FormControl size="small" sx={{ minWidth: 200, flexShrink: 0 }}>
                        <InputLabel id="bossdb-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="bossdb-sort-label"
                            label="Sort by"
                            value={request.ordering}
                            onChange={(e) => handleOrderingChange(e.target.value as BossDBOrdering)}
                        >
                            {BOSSDB_SORT_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading BossDB collections. Please try again.
                    </Alert>
                )}
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        mb: 1,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <PaginationBar
                            pageIndex={currentPage - 1}
                            pageCount={totalPages}
                            pageSize={itemsPerPage}
                            pageSizeOptions={[10, 20, 50, 100]}
                            disabled={isFetching}
                            onPageChange={(pageIndex) => handlePageChange(null, pageIndex + 1)}
                            onPageSizeChange={handleItemsPerPageChange}
                        />
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            {!isFetching && totalItems > 0 && (
                                <>
                                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}-
                                    {Math.min(currentPage * itemsPerPage, totalItems)} of {totalItems} collections
                                    {request.search && ` matching "${request.search}"`}
                                </>
                            )}
                        </Typography>
                    </Box>
                </Box>

                {!isLoading && !isError && !isFetching && totalItems === 0 && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        {request.search ? 'No collections found matching your search' : 'No BossDB collections found'}
                    </Typography>
                )}

                {isLoading && (
                    <>
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                        <BossDBLoadingSkeleton />
                    </>
                )}
                <Box aria-busy={isFetching} sx={{ opacity: isFetching ? 0.5 : 1 }}>
                    {paginatedCollections.map((collection) => (
                        <BossDBPageListItem key={collection.id} {...collection} />
                    ))}
                </Box>

                {totalPages > 1 && (
                    <Box>
                        <TablePagination
                            component="div"
                            count={totalItems}
                            page={currentPage - 1}
                            onPageChange={(_event, nextPage) => handlePageChange(null, nextPage + 1)}
                            rowsPerPage={itemsPerPage}
                            onRowsPerPageChange={(event) => handleItemsPerPageChange(Number(event.target.value))}
                            rowsPerPageOptions={[10, 20, 50, 100]}
                            disabled={isFetching}
                            slotProps={{
                                select: { disabled: isFetching },
                            }}
                            sx={{
                                overflow: 'visible',
                                '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0, pr: 1 },
                                '& .MuiTablePagination-spacer': { display: 'none' },
                            }}
                        />
                    </Box>
                )}
            </Box>
        </Box>
    );
}

export default BossDBSearchPage;
