import { IDataset } from '@/models/Dataset.model';
import { Box, Heading, IconButton } from '@chakra-ui/react';
import Datatype from '@components/Datatype';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';

export function ProjectWorkflowDataTableDatypeCell({ column, row, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();

    if (!value) return null;
    const datatype = row.original?.datatype;
    const datatypeTags = (datatype?.datatype_tags ?? []).map((datatypeTag) =>
        typeof datatypeTag === 'object' ? datatypeTag.datatype_tag : datatypeTag
    );

    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else {
        return (
            <Box>
                <Datatype
                    noOfLines={3}
                    name={value}
                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                    datatypeTags={datatypeTags}
                />
            </Box>
        );
    }
}

export function ProjectWorkflowDataTableDatatypeHeader({ table, column }: HeaderContext<IDataset, unknown>) {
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
                Datatype
            </Heading>
        </Box>
    );
}
