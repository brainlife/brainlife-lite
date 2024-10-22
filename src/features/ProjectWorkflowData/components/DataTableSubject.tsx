import { IDataset } from '@/models/Dataset.model';
import { Box, Heading, IconButton, Link, Text, Tooltip } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowDownAZ, ArrowDownZA, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

export function DataTableSubjectCell({ row, getValue, column }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) return null;
    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else if (row.getIsGrouped() && row.depth === 0) {
        return <Text color={column.getIsSorted() ? 'primary' : 'inherit'}>{value}</Text>;
    } else {
        return <Text color={column.getIsSorted() ? 'primary' : 'inherit'}>{value}</Text>;
    }
}

export function DataTableSubjectHeader({ table, column }: HeaderContext<IDataset, unknown>) {
    const isSorted = column.getIsSorted();

    return (
        <Box display="flex" alignItems="center">
            {column.getIsGrouped() && (
                <Box mr="2">
                    {table.getIsAllRowsExpanded() ? (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="collapse"
                            variant="ghost"
                            icon={<ChevronsDownUp size="20" />}
                        />
                    ) : (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="expand"
                            variant="ghost"
                            icon={<ChevronsUpDown size="20" />}
                        />
                    )}
                </Box>
            )}
            <Tooltip label="toggle sort by subject" placement="top">
                <Heading
                    as={Link}
                    onClick={() => {
                        if (column.getIsSorted()) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'subjectSession', desc: false }]);
                        }
                    }}
                    color={isSorted ? 'primary' : 'inherit'}
                    size="sm"
                >
                    Subject/Session
                </Heading>
            </Tooltip>
            {column.getIsSorted() && (
                <Box ml="2">
                    {isSorted === false || isSorted === 'asc' ? (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'subjectSession', desc: true }]);
                            }}
                            aria-label="sort-asc"
                            variant="ghost"
                            icon={<ArrowDownAZ size="20" />}
                        />
                    ) : (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'subjectSession', desc: false }]);
                            }}
                            aria-label="sort-desc"
                            variant="ghost"
                            icon={<ArrowDownZA size="20" />}
                        />
                    )}
                </Box>
            )}
        </Box>
    );
}
