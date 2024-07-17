import { IDataset } from '@/models/Dataset.model';
import { Box, Heading, IconButton, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

export function ProjectWorkflowDataTableSubjectCell({ row, getValue, column }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) return null;
    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else if (row.getIsGrouped() && row.depth === 0) {
        return <Text color="secondary">{value}</Text>;
    } else {
        return value;
    }
}

export function ProjectWorkflowDataTableSubjectHeader({ table, column }: HeaderContext<IDataset, unknown>) {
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
                            icon={<ChevronUpIcon size="24" />}
                        />
                    ) : (
                        <IconButton
                            colorScheme="secondary"
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="xs"
                            aria-label="expand"
                            icon={<ChevronDownIcon size="24" />}
                        />
                    )}
                </Box>
            ) : null}
            <Heading color={column.getIsGrouped() ? 'secondary' : 'initial'} size="sm">
                Subject
            </Heading>
        </Box>
    );
}
