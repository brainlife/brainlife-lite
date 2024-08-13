import { Box, BoxProps, FormControl, Select, Text } from '@chakra-ui/react';
import InputDebounced from '@components/InputDebounced';
import { Experimental_CssVarsProvider, Pagination } from '@mui/material';
import { Table } from '@tanstack/react-table';
import { PropsWithChildren } from 'react';

function ProjectWorkflowDataTablePagination<T>({
    children,
    pageIndex,
    totalPages,
    onPaginate,
    table,
    rowsPerPage,
    onRowsPerPageChange,
    SummaryFooterComponent = <></>,
    stickyFooter,
    tableContainerProps = {},
}: PropsWithChildren<{
    pageIndex: number;
    rowsPerPage: number;
    numTotalItems: number;
    table: Table<T>;
    totalPages: number;
    onPaginate: (index: number) => void;
    onRowsPerPageChange: (index: number) => void;
    stickyFooter: boolean;
    SummaryFooterComponent?: JSX.Element;
    tableContainerProps?: BoxProps;
}>) {
    return (
        <Box w="100%">
            <Box mb="4" display="flex" justifyContent="space-between" alignItems="center">
                <Experimental_CssVarsProvider>
                    <Pagination
                        count={totalPages}
                        boundaryCount={2}
                        siblingCount={2}
                        page={pageIndex + 1}
                        onChange={(e, value) => onPaginate(value - 1)}
                    />
                </Experimental_CssVarsProvider>
                <Box display="flex" alignItems="center">
                    <Box display="flex" alignItems="center">
                        <Text mr="2" whiteSpace="nowrap">
                            Group table by
                        </Text>
                        <Select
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
                </Box>
            </Box>

            <Box {...tableContainerProps}>{children}</Box>

            <Box bgColor="currBgColor" height="60px" {...(stickyFooter ? { position: 'sticky', bottom: 0 } : {})}>
                <Box display="flex" alignItems="center" w="100%" h="100%" px="4">
                    <Box mr="8" display="flex" alignItems="center">
                        <Text mr="2" fontSize="sm" whiteSpace="nowrap">
                            Go to page
                        </Text>
                        <FormControl w="100px">
                            <InputDebounced
                                placeholder="23..."
                                onDebouncedChange={(val) => {
                                    if (!val) {
                                        return;
                                    }
                                    onPaginate(parseInt(val) - 1);
                                }}
                            />
                        </FormControl>
                    </Box>
                    <Box display="flex" alignItems="center">
                        <Text mr="2" fontSize="sm" whiteSpace="nowrap">
                            Rows per page
                        </Text>
                        <Select onChange={(e) => onRowsPerPageChange(parseInt(e.target.value))} value={rowsPerPage}>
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

export default ProjectWorkflowDataTablePagination;
