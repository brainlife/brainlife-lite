import { IDataset } from '@/models/Dataset.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Box, Heading, IconButton, Tooltip, Link } from '@chakra-ui/react';
import Datatype from '@components/Datatype';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowDownAZ, ArrowDownZA, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

export function DataTableDatypeCell({ column, row, getValue }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();

    if (!value) return null;

    const shortName = formatDatatypeToShortName(value);

    const datatype = row.original;
    const hasGroupAnalysis = datatype.datatype?.groupAnalysis ?? false;
    const datatypeTags = datatype?.datatype_tags ?? [];

    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else {
        return (
            <Box>
                <Datatype
                    noOfLines={3}
                    name={shortName}
                    supportsJupyterNotebook={hasGroupAnalysis}
                    datatypeTags={datatypeTags}
                />
            </Box>
        );
    }
}

export function DataTableDatatypeHeader({ table, column }: HeaderContext<IDataset, unknown>) {
    const isSorted = column.getIsSorted();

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
            )}
            <Tooltip label="toggle sort by datatype" placement="top">
                <Heading
                    as={Link}
                    onClick={() => {
                        if (isSorted) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'datatype', desc: false }]);
                        }
                    }}
                    color={isSorted ? 'primary' : 'inherit'}
                    size="sm"
                >
                    Datatype
                </Heading>
            </Tooltip>
            {isSorted && (
                <Box ml="2">
                    {isSorted === 'asc' ? (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'datatype', desc: true }]);
                            }}
                            aria-label="sort-asc"
                            variant="ghost"
                            icon={<ArrowDownAZ size="20" />}
                        />
                    ) : (
                        <IconButton
                            size="xs"
                            onClick={() => {
                                table.setSorting([{ id: 'datatype', desc: false }]);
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
