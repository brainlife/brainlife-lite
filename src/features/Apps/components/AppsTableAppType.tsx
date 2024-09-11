import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading, IconButton, Link, Text, Tooltip } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowDownAZ, ArrowDownZA, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

export function AppsTableAppTypeCell({ getValue, row, column }: CellContext<IBrainlifeLiteApp, string>) {
    const value = getValue();

    if (column.getIsGrouped() && row.depth === 1) {
        return '';
    } else if (!column.getIsGrouped()) {
        return (
            <Text color={column.getIsSorted() ? 'primary' : 'undefined'} fontWeight="bold" whiteSpace="wrap">
                {value}
            </Text>
        );
    } else {
        return (
            <Text color={column.getIsSorted() ? 'primary' : 'undefined'} fontWeight="bold">
                {value}
            </Text>
        );
    }
}

export function AppsTableAppTypeHeader({ column, table }: HeaderContext<IBrainlifeLiteApp, string>) {
    const sortDirection = column.getIsSorted();

    return (
        <Box display="flex" alignItems="center" w="100%">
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
            <Tooltip label="toggle sort by type" placement="top">
                <Heading
                    as={Link}
                    onClick={() => {
                        if (column.getIsSorted()) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'type', desc: false }]);
                        }
                    }}
                    size="sm"
                >
                    Type
                </Heading>
            </Tooltip>
            {column.getIsSorted() && (
                <Box ml="2">
                    {sortDirection === false || sortDirection === 'asc' ? (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'type', desc: true }]);
                            }}
                            aria-label="sort-asc"
                            variant="ghost"
                            icon={<ArrowDownAZ size="20" />}
                        />
                    ) : (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'type', desc: false }]);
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
