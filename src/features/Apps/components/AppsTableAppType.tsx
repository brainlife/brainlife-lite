import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading, IconButton, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronsDownUp, ChevronsUpDown, ChevronUpIcon } from 'lucide-react';

export function AppsTableAppTypeCell({ getValue, row, column }: CellContext<IBrainlifeLiteApp, string>) {
    const value = getValue();

    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else if (!column.getIsGrouped()) {
        return (
            <Text fontWeight="bold" whiteSpace="wrap">
                {value}
            </Text>
        );
    } else {
        return <Text fontWeight="bold">{value}</Text>;
    }
}

export function AppsTableAppTypeHeader({ column, table }: HeaderContext<IBrainlifeLiteApp, string>) {
    return (
        <Box display="flex" alignItems="center" w="100%">
            {column.getIsGrouped() ? (
                <Box mr="2">
                    {table.getIsAllRowsExpanded() ? (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="collapse"
                            icon={<ChevronsUpDown size="24" />}
                        />
                    ) : (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="expand"
                            icon={<ChevronsDownUp size="24" />}
                        />
                    )}
                </Box>
            ) : null}
            <Heading color={column.getIsGrouped() ? 'secondary' : 'initial'} size="sm">
                Datatype
            </Heading>
        </Box>
    );
}
