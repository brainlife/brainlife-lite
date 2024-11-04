import { Box, BoxProps, Button, Select, Text } from '@chakra-ui/react';
import { Experimental_CssVarsProvider, Pagination } from '@mui/material';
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
    SummaryFooterComponent?: JSX.Element;
    hasDisabledItems?: boolean;
    tableContainerProps?: BoxProps;
    showGrouping?: boolean;
}>) {
    const isSelectable = useMemo(() => {
        return table.getAllColumns().some((column) => column.id === 'select');
    }, [table]);
    const isShowingDisabledRows = isSelectable && table?.getColumn('select')?.getIsFiltered();

    return (
        <Box w="100%">
            <Box mb="4" display="flex" justifyContent="space-between" alignItems="center">
                <Experimental_CssVarsProvider>
                    <Pagination
                        size="small"
                        count={totalPages}
                        boundaryCount={1}
                        siblingCount={1}
                        page={pageIndex + 1}
                        onChange={(e, value) => onPaginate(value - 1)}
                    />
                </Experimental_CssVarsProvider>
                <Box display="flex" alignItems="center">
                    {isSelectable && hasDisabledItems && (
                        <Box mr="2">
                            <Button
                                onClick={onToggleShowDisabledColumns}
                                size="sm"
                                colorScheme="primary"
                                width="160px"
                                variant="outline"
                            >
                                {isShowingDisabledRows ? 'Show' : 'Hide'} disabled rows
                            </Button>
                        </Box>
                    )}
                    {showGrouping && (
                        <Box display="flex" alignItems="center">
                            <Text fontSize="xs" mr="2" whiteSpace="nowrap">
                                Group table by
                            </Text>
                            <Select
                                size="sm"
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

            <Box
                bgColor="currBgColor"
                height={{
                    base: '60px',
                    lg: '80px',
                }}
                {...(stickyFooter ? { position: 'sticky', bottom: 0 } : {})}
            >
                <Box display="flex" alignItems="center" w="100%" h="100%" px="4">
                    <Box mr="2" display="flex" alignItems="center">
                        <Experimental_CssVarsProvider>
                            <Pagination
                                size="small"
                                count={totalPages}
                                boundaryCount={1}
                                siblingCount={1}
                                page={pageIndex + 1}
                                onChange={(e, value) => onPaginate(value - 1)}
                            />
                        </Experimental_CssVarsProvider>
                    </Box>
                    <Box display="flex" alignItems="center">
                        <Text mr="2" fontSize="xs" whiteSpace="nowrap">
                            Rows per page
                        </Text>
                        <Select
                            size="sm"
                            onChange={(e) => onRowsPerPageChange(parseInt(e.target.value))}
                            value={rowsPerPage}
                        >
                            <option>10</option>
                            <option>20</option>
                            <option>50</option>
                            <option>100</option>
                        </Select>
                    </Box>
                    <Box marginLeft="auto">{SummaryFooterComponent}</Box>
                </Box>
            </Box>
        </Box>
    );
}

export default TablePagination;
