import { IBrainlifeLiteApp } from '@/models/App.model';
import { Box, Heading, IconButton, Text, Tooltip, Link, Badge, Avatar } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowDownAZ, ArrowDownZA } from 'lucide-react';

export function AppsTableNameCell({ getValue, column, row }: CellContext<IBrainlifeLiteApp, string>) {
    const value = getValue();
    const isDeprecated = !!row.original.deprecated_by;

    if (row.getIsGrouped()) {
        return <></>;
    }

    return (
        <Box>
            <Box display="flex" alignItems="center">
                <Avatar mr="4" size="sm" src={row.original.avatar} />
                <Box>
                    {isDeprecated && (
                        <Badge mb="1" colorScheme="red">
                            Deprecated
                        </Badge>
                    )}
                    <Text
                        fontWeight="bold"
                        fontSize="md"
                        lineHeight="normal"
                        whiteSpace="wrap"
                        color={column.getIsSorted() ? 'primary' : 'undefined'}
                    >
                        {value}
                    </Text>
                </Box>
            </Box>
        </Box>
    );
}

export function AppsTableNameHeader({ table, column }: HeaderContext<IBrainlifeLiteApp, string>) {
    const sortDirection = column.getIsSorted();
    return (
        <Box display="flex" alignItems="center" w="100%">
            <Tooltip label="toggle sort by name" placement="top">
                <Heading
                    as={Link}
                    onClick={() => {
                        if (column.getIsSorted()) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'name', desc: false }]);
                        }
                    }}
                    size="sm"
                >
                    Name
                </Heading>
            </Tooltip>
            {column.getIsSorted() && (
                <Box ml="2">
                    {sortDirection === false || sortDirection === 'asc' ? (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'name', desc: true }]);
                            }}
                            colorScheme="primary"
                            aria-label="sort-asc"
                            variant="ghost"
                            icon={<ArrowDownAZ size="20" />}
                        />
                    ) : (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'name', desc: false }]);
                            }}
                            colorScheme="primary"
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
