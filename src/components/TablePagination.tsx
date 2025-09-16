import themeMui from '@/themeMui';
import { Box, BoxProps, Button, Pagination, Select, ThemeProvider, Typography } from '@mui/material';
import { Table } from '@tanstack/react-table';
import { PropsWithChildren, useMemo } from 'react';

function TablePagination<T>({
    children,
    pageIndex,
    totalPages,
    onPaginate,
    table,
    rowsPerPage,
    onRowsPerPageChange,
    SummaryFooterComponent = <></>,
    stickyFooter,
    hasDisabledItems = false,
    onToggleShowDisabledColumns,
    tableContainerProps = {},
    showGrouping = true,
    actions = null,
}: PropsWithChildren<{
    pageIndex: number;
    rowsPerPage: number;
    numTotalItems: number;
    table: Table<T>;
    totalPages: number;
    onPaginate: (index: number) => void;
    onRowsPerPageChange: (index: number) => void;
    stickyFooter: boolean;
    onToggleShowDisabledColumns?: () => void;
    SummaryFooterComponent?: React.ReactNode;
    hasDisabledItems?: boolean;
    tableContainerProps?: BoxProps;
    showGrouping?: boolean;
    actions?: React.ReactNode;
}>) {
    const isSelectable = useMemo(() => {
        return table.getAllColumns().some((column) => column.id === 'select');
    }, [table]);
    const isShowingDisabledRows = isSelectable && table?.getColumn('select')?.getIsFiltered();

    return (
        <Box width="100%">
            <Box
                sx={{
                    marginTop: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'sticky',
                    top: 0,
                    zIndex: 1000,
                    bgcolor: 'currBgColor',
                    padding: '0.5rem 0rem',
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {actions && <Box>{actions}</Box>}
                    <ThemeProvider theme={themeMui}>
                        <Pagination
                            size="small"
                            count={totalPages}
                            boundaryCount={1}
                            siblingCount={1}
                            page={pageIndex + 1}
                            onChange={(e, value) => onPaginate(value - 1)}
                        />
                    </ThemeProvider>
                </Box>
                <Box display="flex" alignItems="center">
                    {isSelectable && hasDisabledItems && (
                        <Box mr="2">
                            <Button onClick={onToggleShowDisabledColumns} size="small" variant="outlined">
                                {isShowingDisabledRows ? 'Show' : 'Hide'} disabled rows
                            </Button>
                        </Box>
                    )}
                    {showGrouping && (
                        <Box display="flex" alignItems="center">
                            <Typography sx={{ whiteSpace: 'nowrap' }}>Group table by</Typography>
                            <Select
                                size="small"
                                value={table.getState().grouping[0]}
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
                                <option value="">No grouping selected</option>
                                {table
                                    .getAllColumns()
                                    .filter((x) => x.getCanGroup())
                                    .map((column) => (
                                        <option key={column.id} value={column.id}>
                                            {column.id.toLocaleUpperCase()}
                                        </option>
                                    ))}
                            </Select>
                        </Box>
                    )}
                </Box>
            </Box>

            <Box {...tableContainerProps}>{children}</Box>

            <Box sx={{ height: '60px' }} {...(stickyFooter ? { position: 'sticky', bottom: 0 } : {})}>
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        width: '100%',
                        height: '100%',
                        padding: '0.5rem 0rem',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            marginRight: '0.5rem',
                        }}
                    >
                        <ThemeProvider theme={themeMui}>
                            <Pagination
                                size="small"
                                count={totalPages}
                                boundaryCount={1}
                                siblingCount={1}
                                page={pageIndex + 1}
                                onChange={(e, value) => onPaginate(value - 1)}
                            />
                        </ThemeProvider>
                    </Box>
                    <Box display="flex" alignItems="center">
                        <Typography mr="2" fontSize="xs" whiteSpace="nowrap">
                            Rows per page
                        </Typography>
                        <Select
                            size="small"
                            type="number"
                            onChange={(e) => onRowsPerPageChange(e.target.value)}
                            value={rowsPerPage}
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </Select>
                    </Box>
                    <Box sx={{ marginLeft: 'auto' }}>{SummaryFooterComponent}</Box>
                </Box>
            </Box>
        </Box>
    );
}

export default TablePagination;
