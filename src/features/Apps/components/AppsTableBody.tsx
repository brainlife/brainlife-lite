import { IApp, IBrainlifeLiteApp } from '@/models/App.model';
import { Box, IconButton, TableBody, TableCell, TableRow, Typography } from '@mui/material';
import { flexRender, Row, Table } from '@tanstack/react-table';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import { MouseEvent } from 'react';

function AppsTableBody({
    table,
    onSelectItem,
    onRowClick,
}: {
    table: Table<IBrainlifeLiteApp>;
    onSelectItem?: (row: IApp | undefined) => void;
    onRowClick?: (row: IApp) => void;
}) {
    const handleRowClick = (row: Row<IBrainlifeLiteApp>, event: MouseEvent) => {
        if (row.getIsGrouped()) return;
        if (!row.getCanSelect()) return;

        if (onRowClick) {
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
            const { appType, ...app } = row.original;
            onRowClick(app);
            return;
        }

        if (onSelectItem) {
            row.getToggleSelectedHandler()(event);
        }
    };

    return (
        <TableBody>
            {table.getRowModel().rows.map((row) => (
                <TableRow
                    key={row.id}
                    sx={[
                        {
                            backgroundColor: row.getIsSelected()
                                ? 'secondary.light'
                                : row.getCanSelect()
                                  ? 'white'
                                  : 'grey.100',
                            '&:hover': {
                                filter: row.getIsGrouped()
                                    ? 'default'
                                    : row.getCanSelect()
                                      ? 'brightness(0.9)'
                                      : 'brightness(1)',
                                cursor: row.getIsGrouped() ? 'default' : row.getCanSelect() ? 'pointer' : 'not-allowed',
                            },
                            '&:active': {
                                backgroundColor: row.getCanSelect() ? 'secondary.main' : '',
                            },
                        },
                        (theme) =>
                            theme.applyStyles(
                                'dark',
                                row.getIsSelected()
                                    ? {
                                          color: 'secondary.contrastText',
                                          '& .MuiTableCell-root': { color: 'secondary.contrastText' },
                                      }
                                    : {}
                            ),
                    ]}
                    onClick={(event) => handleRowClick(row, event)}
                >
                    {row.getVisibleCells().map((cell) => (
                        <TableCell
                            key={cell.id}
                            sx={{
                                bgcolor: row.getIsGrouped() ? 'grey.300' : 'inherit',
                                width: cell.column.getSize(),
                                minWidth: cell.column.getSize(),
                            }}
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                {cell.getIsGrouped() ? (
                                    <>
                                        {row.getIsExpanded() ? (
                                            <IconButton
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    row.getToggleExpandedHandler()();
                                                }}
                                                aria-label="collapse"
                                                size="small"
                                                sx={{ mr: 2 }}
                                            >
                                                <ChevronUpIcon />
                                            </IconButton>
                                        ) : (
                                            <IconButton
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    row.getToggleExpandedHandler()();
                                                }}
                                                aria-label="expand"
                                                size="small"
                                                sx={{ mr: 2 }}
                                            >
                                                <ChevronDownIcon />
                                            </IconButton>
                                        )}
                                        <Typography variant="body2" sx={{ width: '40px' }}>
                                            ({row.subRows.length})
                                        </Typography>
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </>
                                ) : (
                                    flexRender(cell.column.columnDef.cell, cell.getContext())
                                )}
                            </Box>
                        </TableCell>
                    ))}
                </TableRow>
            ))}
        </TableBody>
    );
}

export default AppsTableBody;
