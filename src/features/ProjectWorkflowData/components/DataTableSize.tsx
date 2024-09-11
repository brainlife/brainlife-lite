import { IDataset } from '@/models/Dataset.model';
import { Box, Heading, IconButton, Link, Tooltip, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowUp01, ArrowUp10 } from 'lucide-react';
import prettyBytes from 'pretty-bytes';

export function DataTableSizeCell({ row, column, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<number>();
    if (!value) return null;

    const sizeString = prettyBytes(value);

    if (row.getIsExpanded() && row.depth === 0) {
        // is parent grouped row
        return <Text color={column.getIsSorted() ? 'primary' : 'inherit'}>Total: {sizeString}</Text>;
    } else {
        return <Text color={column.getIsSorted() ? 'primary' : 'inherit'}>{sizeString}</Text>;
    }
}

export function DataTableSizeHeader({ column, table }: HeaderContext<IDataset, number>) {
    const isSorted = column.getIsSorted();
    return (
        <Box display="flex" alignItems="center">
            <Tooltip label="toggle sort by size" placement="top">
                <Heading
                    as={Link}
                    onClick={() => {
                        if (column.getIsSorted()) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'size', desc: true }]);
                        }
                    }}
                    size="sm"
                    color={isSorted ? 'primary' : 'inherit'}
                >
                    Size
                </Heading>
            </Tooltip>
            {column.getIsSorted() && (
                <Box ml="2">
                    {isSorted === false || isSorted === 'asc' ? (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'size', desc: true }]);
                            }}
                            aria-label="sort-asc"
                            variant="ghost"
                            icon={<ArrowUp01 size="20" />}
                        />
                    ) : (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'size', desc: false }]);
                            }}
                            aria-label="sort-desc"
                            variant="ghost"
                            icon={<ArrowUp10 size="20" />}
                        />
                    )}
                </Box>
            )}
        </Box>
    );
}
