import { IApp } from '@/models/App.model';
import {
    Box,
    FormControl,
    FormControlLabel,
    MenuItem,
    Pagination,
    Paper,
    PaperProps,
    Select,
    Skeleton,
    Switch,
    Table,
    TableContainer,
    Typography,
} from '@mui/material';
import { memo, useEffect, useState } from 'react';
import useAppsTableState from '../hooks/useAppsTableState';
import AppsTableBody from './AppsTableBody';
import AppsTableHead from './AppsTableHead';
import InputDebounced from '@/components/InputDebounced';

function AppsTable({
    onSelectItem,
    onRowClick,
    disabledIds,
    tableContainerProps = {},
}: {
    onSelectItem?: (row: IApp | undefined) => void;
    onRowClick?: (row: IApp) => void;
    disabledIds?: Set<string>;
    tableContainerProps?: PaperProps;
}) {
    const [globalFilterDisabledIds, setGlobalFilterDisabledIds] = useState<Set<string> | undefined>(disabledIds);
    const [globalFilterSearchString, setGlobalFilterSearchString] = useState('');
    const { table, isLoading, isError } = useAppsTableState(globalFilterDisabledIds, globalFilterSearchString);

    const totalPages = table.getPageCount();
    const pageIndex = table.getState().pagination.pageIndex;
    const onPaginate = (pageIndex: number) => {
        table.setPageIndex(pageIndex);
    };
    const rowsPerPage = table.getState().pagination.pageSize;
    const onRowsPerPageChange = (rowsPerPage: number) => {
        table.setPageSize(rowsPerPage);
    };
    const numTotalItems = table.getRowCount();

    useEffect(() => {
        table.setGrouping(['Type']);
        table.setSorting([{ id: 'Type', desc: false }]);
    }, [table]);

    const selectedRow = table.getSelectedRowModel().flatRows[0];
    useEffect(() => {
        if (!onSelectItem) return;
        if (!selectedRow) {
            onSelectItem(undefined);
            return;
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { appType, ...app } = selectedRow.original;
        onSelectItem(app);
    }, [onSelectItem, table, selectedRow]);

    if (isLoading) {
        return (
            <Box sx={{ marginTop: '4rem' }}>
                <Skeleton sx={{ transformOrigin: '0 0', transform: 'none' }} width="100%" height="76vh" />
            </Box>
        );
    }

    if (isError) {
        return (
            <Typography variant="body2" color="error">
                There was an error
            </Typography>
        );
    }

    return (
        <Box>
            <Box
                sx={{
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    backgroundColor: 'background.paper',
                    padding: '0.5rem 0rem',
                }}
            >
                <Pagination
                    size="small"
                    count={totalPages}
                    boundaryCount={1}
                    siblingCount={1}
                    page={pageIndex + 1}
                    onChange={(_, value) => onPaginate(value - 1)}
                />
                <Box display="flex" alignItems="center">
                    {!!disabledIds && (
                        <Box mr="2">
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={!!globalFilterDisabledIds}
                                        onChange={() =>
                                            setGlobalFilterDisabledIds((prev) => (prev ? undefined : disabledIds))
                                        }
                                        size="small"
                                    />
                                }
                                label={
                                    <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                                        Only show compatible apps
                                    </Typography>
                                }
                            />
                        </Box>
                    )}
                    <FormControl sx={{ display: 'flex', alignItems: 'center' }}>
                        <Select
                            size="small"
                            displayEmpty={true}
                            renderValue={() => {
                                if (table.getState().grouping[0]) {
                                    return (
                                        <Typography sx={{ fontSize: '12px' }}>
                                            {table.getState().grouping[0]}
                                        </Typography>
                                    );
                                }
                                return <Typography sx={{ fontSize: '12px' }}>Group by value</Typography>;
                            }}
                            sx={{ fontSize: '12px', width: '180px' }}
                            value={table.getState().grouping[0] ?? ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                if (!value) {
                                    table.resetGrouping();
                                } else {
                                    table.resetGrouping();
                                    table.getColumn(value)?.toggleGrouping();
                                }
                            }}
                        >
                            <MenuItem sx={{ fontSize: '12px' }} value="">
                                No grouping selected
                            </MenuItem>
                            {table
                                .getAllColumns()
                                .filter((x) => x.getCanGroup())
                                .map((column) => (
                                    <MenuItem sx={{ fontSize: '12px' }} key={column.id} value={column.id}>
                                        {column.id}
                                    </MenuItem>
                                ))}
                        </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ marginLeft: '1rem', minWidth: '280px' }}>
                        <InputDebounced
                            size="small"
                            placeholder="Search apps..."
                            slotProps={{ input: { sx: { fontSize: '12px' } } }}
                            value={globalFilterSearchString}
                            onDebouncedChange={setGlobalFilterSearchString}
                        />
                    </FormControl>
                </Box>
            </Box>
            <TableContainer component={Paper} elevation={0} {...tableContainerProps}>
                <Table size="small" stickyHeader>
                    <AppsTableHead table={table} />
                    <AppsTableBody table={table} onSelectItem={onSelectItem} onRowClick={onRowClick} />
                </Table>
            </TableContainer>
            <Box
                sx={{
                    height: '60px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    position: 'sticky',
                    bottom: 0,
                    backgroundColor: 'background.paper',
                }}
            >
                <Box display="flex" alignItems="center">
                    <Typography variant="body2" sx={{ marginRight: '0.5rem', fontSize: '12px', whiteSpace: 'nowrap' }}>
                        Rows per page
                    </Typography>
                    <Select
                        size="small"
                        sx={{ width: '100px', fontSize: '12px' }}
                        type="number"
                        onChange={(e) => onRowsPerPageChange(e.target.value)}
                        value={rowsPerPage}
                    >
                        <MenuItem value={10}>10</MenuItem>
                        <MenuItem value={20}>20</MenuItem>
                        <MenuItem value={50}>50</MenuItem>
                        <MenuItem value={100}>100</MenuItem>
                    </Select>
                </Box>
                <Box>
                    <Typography fontSize="14px">Total Apps</Typography>
                    <Typography fontSize="14px">{numTotalItems}</Typography>
                </Box>
            </Box>
        </Box>
    );
}

const MemoizedAppsTable = memo(AppsTable);

export default MemoizedAppsTable;
