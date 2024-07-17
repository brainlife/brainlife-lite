import { IDataset } from '@/models/Dataset.model';
import { Box, Heading, IconButton, Text } from '@chakra-ui/react';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

export function ProjectWorkflowDataTableCreateDateCell({ column, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) return '';
    const date = new Date(value).toLocaleDateString();
    if (column.getIsGrouped()) {
        return <Text color="secondary">{date}</Text>;
    } else {
        return date;
    }
}

export function ProjectWorkflowDataTableCreateDateHeader({ table, column }: HeaderContext<IDataset, unknown>) {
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
                Date Created
            </Heading>
        </Box>
    );
}
