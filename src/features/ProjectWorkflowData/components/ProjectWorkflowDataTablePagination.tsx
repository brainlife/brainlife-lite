import { Box, Button, FormControl, Select, Stat, StatHelpText, StatLabel, StatNumber, Text } from '@chakra-ui/react';
import { IDataset } from '@models/Dataset.model';
import { Experimental_CssVarsProvider, Pagination } from '@mui/material';
import InputDebounced from '@components/InputDebounced';
import { Table } from '@tanstack/react-table';
import prettyBytes from 'pretty-bytes';
import { PropsWithChildren, useMemo } from 'react';
import { AddIcon } from '@chakra-ui/icons';

function ProjectWorkflowDataTablePagination({
    children,
    pageIndex,
    totalPages,
    onPaginate,
    table,
    numTotalItems,
    sizeTotalItems,
    rowsPerPage,
    onRowsPerPageChange,
}: PropsWithChildren<{
    pageIndex: number;
    rowsPerPage: number;
    numTotalItems: number;
    sizeTotalItems: number;
    table: Table<IDataset>;
    totalPages: number;
    onPaginate: (index: number) => void;
    onRowsPerPageChange: (index: number) => void;
}>) {
    const selectedRows = table.getSelectedRowModel().flatRows;

    const selectedRowsSize = useMemo(() => {
        return selectedRows.reduce((acc, row) => acc + (row.original.size || 0), 0);
    }, [selectedRows]);

    return (
        <Box>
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
                    <Button ml="8" h="40px" leftIcon={<AddIcon />} w="220px" size="lg" colorScheme="primary">
                        Upload data
                    </Button>
                </Box>
            </Box>

            {children}

            <Box position="sticky" bottom="0" bgColor="currBgColor" height="80px">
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
                    <Box ml="auto">
                        <Stat size="xs">
                            <StatLabel fontSize="xs">
                                {selectedRows.length === 0 ? 'Total Data Objects' : 'Selected:'}
                            </StatLabel>
                            <Box display="flex">
                                {selectedRows.length > 0 && (
                                    <Box display="flex">
                                        <StatNumber mr="2">{selectedRows.length}</StatNumber>
                                        <StatHelpText>{prettyBytes(selectedRowsSize)}</StatHelpText>
                                        <Text mx="3" color="muted">
                                            |
                                        </Text>
                                    </Box>
                                )}
                                <Box display="flex">
                                    <StatNumber mr="2">{numTotalItems}</StatNumber>
                                    <StatHelpText>{prettyBytes(sizeTotalItems)}</StatHelpText>
                                </Box>
                            </Box>
                        </Stat>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectWorkflowDataTablePagination;
