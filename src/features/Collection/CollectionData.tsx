import InputDebounced from '@/components/InputDebounced';
import PaginationBar from '@/components/PaginationBar';
import { useCollectionNavigation } from '@/features/Collections/contexts/CollectionNavigationContext';
import { COLLECTION_PAGE_SIZE_OPTIONS } from '@/features/Collections/contexts/CollectionNavigationContext.defs';
import useGetDataladCollectionById from '@/domains/collection/useGetDataladCollectionById';
import useGetDataladCollectionVersions from '@/domains/collection/useGetDataladCollectionVersions';
import {
    Box,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TablePagination,
    TableRow,
    Typography,
} from '@mui/material';
import { collectionVersionOptions } from './Collection.helpers';
import CollectionDataTableBody from './components/CollectionDataTableBody';
import CollectionDataTableHead from './components/CollectionDataTableHead';
import CollectionsPageCopyButton from './components/CollectionsPageCopyButton';
import useCollectionDataTableState from './hooks/useCollectionDataTableState';
import DatatypeNext from '@/domains/datatype/DatatypeNext';

function CollectionData() {
    const { collectionId, dataTableFilters, updateDataTableFilter, goToVersion } = useCollectionNavigation();
    const { data: collection } = useGetDataladCollectionById(collectionId);
    const { data: collectionVersions } = useGetDataladCollectionVersions(collection?.path);
    const versions = collectionVersionOptions(collection, collectionVersions);
    const selectedVersion = versions.some((item) => item._id === collectionId) ? collectionId || '' : '';
    const { table, isLoading, isFetching, isError, groupCount, datatypeOptions, hasFilters } =
        useCollectionDataTableState();

    const pageIndex = table.getState().pagination.pageIndex;
    const pageSize = table.getState().pagination.pageSize;
    const pageCount = Math.max(1, table.getPageCount());

    if (isError) {
        return (
            <Box sx={{ py: 4 }}>
                <Typography color="error" variant="body2">
                    There was an error loading datasets for this collection.
                </Typography>
            </Box>
        );
    }

    return (
        <Paper sx={{ p: 2, mt: 2, borderRadius: 2 }} variant="paper">
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel>Version</InputLabel>
                    <Select
                        label="Version"
                        value={selectedVersion}
                        disabled={versions.length === 0}
                        onChange={(event) => goToVersion(event.target.value)}
                    >
                        {versions.map((item) => (
                            <MenuItem key={item._id} value={item._id}>
                                {item.version}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <InputDebounced
                    size="small"
                    label="Search"
                    placeholder="Search subjects, sessions, or descriptions"
                    value={dataTableFilters.searchTerm}
                    onDebouncedChange={(value) => updateDataTableFilter({ searchTerm: value }, { replace: true })}
                    debounceMs={300}
                    sx={{ flex: 1, minWidth: 220 }}
                />
                <FormControl size="small" sx={{ minWidth: 180 }}>
                    <InputLabel>Datatype</InputLabel>
                    <Select
                        label="Datatype"
                        value={
                            datatypeOptions.some((option) => option.id === dataTableFilters.datatype)
                                ? dataTableFilters.datatype
                                : ''
                        }
                        onChange={(event) => updateDataTableFilter({ datatype: event.target.value })}
                        sx={{
                            '& .MuiSelect-select': {
                                display: 'flex',
                                alignItems: 'center',
                                '& .MuiTypography-root': { lineHeight: 1 },
                            },
                        }}
                    >
                        <MenuItem value="">All datatypes</MenuItem>
                        {datatypeOptions.map((option) => (
                            <MenuItem
                                key={option.id}
                                value={option.id}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    '& .MuiTypography-root': { lineHeight: 1 },
                                }}
                            >
                                <DatatypeNext name={option.label} useShortName datatypeTags={[]} annotations={[]} />
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    bgcolor: 'background.paper',
                    py: 0.5,
                }}
            >
                <PaginationBar
                    pageIndex={pageIndex}
                    pageCount={pageCount}
                    labelText="Subject/Sessions Per Page"
                    pageSize={pageSize}
                    pageSizeOptions={COLLECTION_PAGE_SIZE_OPTIONS}
                    disabled={isFetching}
                    onPageChange={(index) => table.setPageIndex(index)}
                    onPageSizeChange={(size) => table.setPageSize(size)}
                />
                <CollectionsPageCopyButton />
            </Box>

            <Box>
                <TableContainer
                    component={Paper}
                    elevation={0}
                    className="sleek-scrollbar"
                    sx={{
                        maxHeight: 'calc(100vh - 284px)',
                        overflow: 'auto',
                        opacity: isFetching && !isLoading ? 0.6 : 1,
                        transition: 'opacity 0.15s ease',
                    }}
                >
                    <Table size="small" stickyHeader>
                        <CollectionDataTableHead table={table} />
                        {isLoading ? (
                            <TableBody>
                                <TableRow>
                                    <TableCell colSpan={3}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ py: 4, textAlign: 'center' }}
                                        >
                                            Loading datasets…
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        ) : (
                            <CollectionDataTableBody table={table} />
                        )}
                    </Table>
                    {!isLoading && groupCount === 0 && (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                {hasFilters
                                    ? 'No datasets match these filters.'
                                    : 'No datasets found in this collection.'}
                            </Typography>
                        </Box>
                    )}
                </TableContainer>
            </Box>
            <Box>
                <TablePagination
                    component="div"
                    count={groupCount}
                    page={pageIndex}
                    onPageChange={(_event, nextPage) => table.setPageIndex(nextPage)}
                    rowsPerPage={pageSize}
                    onRowsPerPageChange={(event) => table.setPageSize(Number(event.target.value))}
                    rowsPerPageOptions={COLLECTION_PAGE_SIZE_OPTIONS}
                    disabled={isFetching}
                    slotProps={{
                        select: { disabled: isFetching },
                    }}
                    labelRowsPerPage="Subject/Sessions Per Page"
                    sx={{
                        overflow: 'visible',
                        '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0, pr: 1 },
                        '& .MuiTablePagination-spacer': { display: 'none' },
                    }}
                />
            </Box>
        </Paper>
    );
}

export default CollectionData;
