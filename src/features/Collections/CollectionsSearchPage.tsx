import AppRoutesStyles from '@/AppRoutes.styles';
import DatatypeNext from '@/components/DatatypeNext';
import InputDebounced from '@/components/InputDebounced';
import PaginationBar from '@/components/PaginationBar';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useGetDataladCollections from '@/hooks/useGetDataladCollections';
import { IDataType } from '@/models/App.model';
import {
    Alert,
    Autocomplete,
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
import { useEffect, useMemo } from 'react';
import { filterAndSortCollections, latestCollectionsGroupedByKey, paginateItems } from './Collections.helpers';
import CollectionsPageListItem from './components/CollectionsPageListItem';
import {
    CollectionNavigationProvider,
    CollectionOrdering,
    useCollectionNavigation,
} from './contexts/CollectionNavigationContext';
import {
    COLLECTION_SEARCH_PAGE_SIZE_OPTIONS,
    COLLECTION_SORT_OPTIONS,
} from './contexts/CollectionNavigationContext.defs';

function CollectionsLoadingSkeleton() {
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

function CollectionsSearchPageContent() {
    const { searchRequest, updateSearchRequest } = useCollectionNavigation();
    const { data, isLoading, isError, isFetching } = useGetDataladCollections();
    const { data: datatypesMap } = useQuery(datatypeQueries.datatypeMap());

    const handleSearchChange = (value: string) => {
        updateSearchRequest({ search: value.trim(), page: 1 }, { replace: true });
    };

    const datatypeOptions = useMemo(() => {
        const ids = new Set<string>();
        for (const collection of latestCollectionsGroupedByKey(data ?? [])) {
            for (const datatypeId of Object.keys(collection.stats?.datatypes || {})) ids.add(datatypeId);
        }
        const options: IDataType[] = [];
        for (const datatypeId of ids) {
            const datatype = datatypesMap?.get(datatypeId)?.datatype;
            if (datatype?.name) options.push(datatype);
        }
        return options.sort((left, right) => (left.name || '').localeCompare(right.name || ''));
    }, [data, datatypesMap]);

    const selectedDatatype = datatypeOptions.find((option) => option._id === searchRequest.datatype) ?? null;

    const filteredCollections = useMemo(
        () =>
            filterAndSortCollections(data ?? [], searchRequest.search, searchRequest.ordering, {
                datatypeId: searchRequest.datatype,
                datatypeName: (datatypeId) => datatypesMap?.get(datatypeId)?.datatype.name,
            }),
        [data, datatypesMap, searchRequest.datatype, searchRequest.ordering, searchRequest.search]
    );

    const currentPage = searchRequest.page;
    const itemsPerPage = searchRequest.pageSize;
    const totalItems = filteredCollections.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedCollections = paginateItems(filteredCollections, currentPage - 1, itemsPerPage);

    useEffect(() => {
        if (totalPages > 0 && currentPage > totalPages) {
            updateSearchRequest({ page: totalPages }, { replace: true });
        }
    }, [currentPage, totalPages, updateSearchRequest]);

    const handlePageChange = (_event: unknown, page: number) => {
        updateSearchRequest({ page });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleItemsPerPageChange = (newItemsPerPage: number) => {
        updateSearchRequest({ pageSize: newItemsPerPage, page: 1 });
    };

    const handleOrderingChange = (ordering: CollectionOrdering) => {
        if (ordering === searchRequest.ordering) return;
        updateSearchRequest({ ordering, page: 1 });
    };

    const handleDatatypeChange = (datatype: IDataType | null) => {
        const datatypeId = datatype?._id ?? '';
        if (datatypeId === searchRequest.datatype) return;
        updateSearchRequest({ datatype: datatypeId, page: 1 });
    };

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 8 }}>
            <Typography variant="h5" color="primary.main" fontWeight={700}>
                Dataset Library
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
                    <InputDebounced
                        fullWidth
                        size="small"
                        variant="outlined"
                        placeholder="Search the dataset library by name, author, path, or datatype"
                        value={searchRequest.search}
                        debounceMs={300}
                        onDebouncedChange={handleSearchChange}
                    />
                    <FormControl size="small" sx={{ minWidth: 200, flexShrink: 0 }}>
                        <InputLabel id="collection-sort-label">Sort by</InputLabel>
                        <Select
                            labelId="collection-sort-label"
                            label="Sort by"
                            value={searchRequest.ordering}
                            onChange={(e) => handleOrderingChange(e.target.value as CollectionOrdering)}
                        >
                            {COLLECTION_SORT_OPTIONS.map((option) => (
                                <MenuItem key={option.value} value={option.value}>
                                    {option.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </Box>
                <Autocomplete
                    size="small"
                    options={datatypeOptions}
                    value={selectedDatatype}
                    onChange={(_event, value) => handleDatatypeChange(value)}
                    getOptionLabel={(option) => option.name ?? ''}
                    isOptionEqualToValue={(option, value) => (option._id ?? '') === (value._id ?? '')}
                    renderOption={(props, option) => {
                        const { key, ...optionProps } = props;
                        return (
                            <Box key={key} component="li" {...optionProps}>
                                <DatatypeNext
                                    name={option.name || ''}
                                    useShortName
                                    supportsGroupAnalysis={!!option.groupAnalysis}
                                    supportsValidation={!!option.validator}
                                    datatypeTags={[]}
                                    annotations={[]}
                                />
                            </Box>
                        );
                    }}
                    renderInput={(params) => (
                        <TextField {...params} label="Filter by datatype" placeholder="All datatypes" />
                    )}
                    sx={{ mb: 1, maxWidth: 480, width: '200px' }}
                />

                {isError && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        There was an error loading the dataset library. Please try again.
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
                            pageSizeOptions={COLLECTION_SEARCH_PAGE_SIZE_OPTIONS}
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
                                    {searchRequest.search && ` matching "${searchRequest.search}"`}
                                    {selectedDatatype?.name && ` with ${selectedDatatype.name}`}
                                </>
                            )}
                        </Typography>
                    </Box>
                </Box>

                {!isLoading && !isError && !isFetching && totalItems === 0 && (
                    <Typography color="warning.main" variant="body2" sx={{ mb: 2 }}>
                        {searchRequest.search || searchRequest.datatype
                            ? 'No collections found matching your search'
                            : 'No collections found'}
                    </Typography>
                )}

                {isLoading && (
                    <>
                        <CollectionsLoadingSkeleton />
                        <CollectionsLoadingSkeleton />
                        <CollectionsLoadingSkeleton />
                    </>
                )}
                <Box aria-busy={isFetching} sx={{ opacity: isFetching ? 0.5 : 1 }}>
                    {paginatedCollections.map((collection) => (
                        <CollectionsPageListItem key={collection._id} {...collection} />
                    ))}
                </Box>

                {totalPages > 1 && (
                    <Box>
                        <TablePagination
                            component="div"
                            count={totalItems}
                            page={Math.max(0, currentPage - 1)}
                            onPageChange={(_event, nextPage) => handlePageChange(null, nextPage + 1)}
                            rowsPerPage={itemsPerPage}
                            onRowsPerPageChange={(event) => handleItemsPerPageChange(Number(event.target.value))}
                            rowsPerPageOptions={[...COLLECTION_SEARCH_PAGE_SIZE_OPTIONS]}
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

function CollectionsSearchPage() {
    return (
        <CollectionNavigationProvider>
            <CollectionsSearchPageContent />
        </CollectionNavigationProvider>
    );
}

export default CollectionsSearchPage;
