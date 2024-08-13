import { IDataset } from '@/models/Dataset.model';
import { Box, Heading, IconButton, Link, Text, Tooltip } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowDownNarrowWide, ArrowDownWideNarrow, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

export function DataTableCreateDateCell({ column, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) return '';
    const date = new Date(value).toLocaleDateString();
    if (column.getIsGrouped()) {
        return <Text color="secondary">{date}</Text>;
    } else {
        return date;
    }
}

export function DataTableCreateDateHeader({ table, column }: HeaderContext<IDataset, unknown>) {
    const isSorted = column.getIsSorted();
    return (
        <Box display="flex" alignItems="center">
            {column.getIsGrouped() ? (
                <Box mr="2">
                    {table.getIsAllRowsExpanded() ? (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="collapse"
                            icon={<ChevronsDownUp size="20" />}
                        />
                    ) : (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="expand"
                            icon={<ChevronsUpDown size="20" />}
                        />
                    )}
                </Box>
            ) : null}
            <Tooltip label="toggle sort by created" placement="top">
                <Heading
                    as={Link}
                    onClick={() => {
                        if (column.getIsSorted()) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'created', desc: false }]);
                        }
                    }}
                    color={isSorted ? 'primary' : 'inherit'}
                    size="sm"
                >
                    Created
                </Heading>
            </Tooltip>
            {column.getIsSorted() && (
                <Box ml="2">
                    {isSorted === false || isSorted === 'asc' ? (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'created', desc: true }]);
                            }}
                            aria-label="sort-asc"
                            variant="ghost"
                            icon={<ArrowDownNarrowWide />}
                        />
                    ) : (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'created', desc: false }]);
                            }}
                            aria-label="sort-desc"
                            variant="ghost"
                            icon={<ArrowDownWideNarrow size="20" />}
                        />
                    )}
                </Box>
            )}
        </Box>
    );
}
