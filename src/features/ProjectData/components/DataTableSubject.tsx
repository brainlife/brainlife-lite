import { IDataset } from '@/models/Dataset.model';
import { Box, Typography, IconButton, Link, Tooltip } from '@mui/material';
import { CellContext, HeaderContext } from '@tanstack/react-table';
import { ArrowDownAZ, ArrowDownZA, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

export function DataTableSubjectCell({ row, getValue, column }: CellContext<IDataset, unknown>) {
    const value = getValue<string>();
    if (!value) return null;
    if (row.getIsExpanded() && column.getIsGrouped() && row.depth === 1) {
        return '';
    } else if (row.getIsGrouped() && row.depth === 0) {
        return (
            <Typography variant="body2" color={column.getIsSorted() ? 'primary.main' : 'inherit'}>
                {value}
            </Typography>
        );
    } else {
        return (
            <Typography variant="body2" color={column.getIsSorted() ? 'primary.main' : 'inherit'}>
                {value}
            </Typography>
        );
    }
}

export function DataTableSubjectHeader({ table, column }: HeaderContext<IDataset, unknown>) {
    const isSorted = column.getIsSorted();

    return (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {column.getIsGrouped() && (
                <Box sx={{ mr: 2 }}>
                    {table.getIsAllRowsExpanded() ? (
                        <IconButton
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="small"
                            aria-label="collapse"
                            sx={{ color: 'secondary.main' }}
                        >
                            <ChevronsDownUp size={20} />
                        </IconButton>
                    ) : (
                        <IconButton
                            onClick={table.getToggleAllRowsExpandedHandler()}
                            size="small"
                            aria-label="expand"
                            sx={{ color: 'secondary.main' }}
                        >
                            <ChevronsUpDown size={20} />
                        </IconButton>
                    )}
                </Box>
            )}
            <Tooltip title="toggle sort by subject" placement="top">
                <Typography
                    component={Link}
                    onClick={() => {
                        if (column.getIsSorted()) {
                            table.resetSorting();
                        } else {
                            table.setSorting([{ id: 'Subject / Session', desc: false }]);
                        }
                    }}
                    color={isSorted ? 'primary.main' : 'inherit'}
                    variant="subtitle2"
                    sx={{ cursor: 'pointer', textDecoration: 'none' }}
                >
                    Subj/Sess
                </Typography>
            </Tooltip>
            {column.getIsSorted() && (
                <Box sx={{ ml: 2 }}>
                    {isSorted === false || isSorted === 'asc' ? (
                        <IconButton
                            size="small"
                            onClick={() => {
                                table.setSorting([{ id: 'Subject / Session', desc: true }]);
                            }}
                            aria-label="sort-asc"
                            sx={{ color: 'inherit' }}
                        >
                            <ArrowDownAZ size={20} />
                        </IconButton>
                    ) : (
                        <IconButton
                            size="small"
                            onClick={() => {
                                table.setSorting([{ id: 'Subject / Session', desc: false }]);
                            }}
                            aria-label="sort-desc"
                            sx={{ color: 'inherit' }}
                        >
                            <ArrowDownZA size={20} />
                        </IconButton>
                    )}
                </Box>
            )}
        </Box>
    );
}
