import { Box, Button, ButtonBase, Table, TableBody, TableCell, TableHead, TableRow, Tooltip } from '@mui/material';

export type HeatmapCell = { rowId: string; columnId: string };
type CellColor = { backgroundColor: string; color: string };

export default function HeatmapTable({
    ariaLabel,
    nameHeader,
    nameWidth,
    columns,
    rows,
    valueLabel,
    getValue,
    formatValue,
    getColor,
    active,
    onRowOpen,
    onCellSelect,
}: {
    ariaLabel: string;
    nameHeader: string;
    nameWidth: number;
    columns: { id: string; label: string }[];
    rows: { id: string; name: string }[];
    valueLabel: string;
    getValue: (cell: HeatmapCell) => number | undefined;
    formatValue: (value: number | undefined) => string;
    getColor: (value: number, scheme: 'light' | 'dark') => CellColor;
    active: HeatmapCell | null;
    onRowOpen: (rowId: string) => void;
    onCellSelect: (cell: HeatmapCell) => void;
}) {
    return (
        <Table
            size="small"
            aria-label={ariaLabel}
            sx={{
                tableLayout: 'fixed',
                width: '100%',
                '& td, & th': { p: 0.4, borderBottom: 'none' },
                '& th': { fontSize: '.7rem', color: 'text.secondary' },
            }}
        >
            <colgroup>
                <col style={{ width: nameWidth }} />
                {columns.map((column) => (
                    <col key={column.id} />
                ))}
            </colgroup>
            <TableHead>
                <TableRow>
                    <TableCell>{nameHeader}</TableCell>
                    {columns.map((column) => (
                        <TableCell key={column.id} align="center" scope="col">
                            {column.label}
                        </TableCell>
                    ))}
                </TableRow>
            </TableHead>
            <TableBody>
                {rows.map((row) => (
                    <TableRow key={row.id}>
                        <TableCell component="th" scope="row">
                            <Tooltip title={row.name}>
                                <Button
                                    size="small"
                                    onClick={() => onRowOpen(row.id)}
                                    sx={{
                                        maxWidth: '100%',
                                        minWidth: 0,
                                        justifyContent: 'flex-start',
                                        fontSize: '.75rem',
                                        fontWeight: 600,
                                        textTransform: 'none',
                                        textAlign: 'left',
                                    }}
                                >
                                    <Box
                                        component="span"
                                        sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                    >
                                        {row.name}
                                    </Box>
                                </Button>
                            </Tooltip>
                        </TableCell>
                        {columns.map((column) => {
                            const cell = { rowId: row.id, columnId: column.id };
                            const value = getValue(cell);
                            const isActive = active?.rowId === row.id && active?.columnId === column.id;
                            return (
                                <TableCell key={column.id} align="center">
                                    <Tooltip
                                        title={`${row.name} · ${column.label} · ${valueLabel} ${formatValue(value)}`}
                                    >
                                        <Box>
                                            <ButtonBase
                                                disabled={value === undefined}
                                                onClick={() => onCellSelect(cell)}
                                                aria-pressed={isActive}
                                                aria-label={`${row.name}, ${column.label}, ${valueLabel} ${value === undefined ? 'No score' : formatValue(value)}`}
                                                sx={(theme) => {
                                                    const outline = `2px solid var(--mui-palette-text-primary)`;
                                                    return {
                                                        width: '100%',
                                                        minHeight: 44,
                                                        fontSize: '.75rem',
                                                        fontVariantNumeric: 'tabular-nums',
                                                        borderRadius: 0.5,
                                                        ...(value === undefined
                                                            ? {
                                                                  backgroundColor: 'var(--mui-palette-surfaceMuted)',
                                                                  color: 'var(--mui-palette-text-disabled)',
                                                              }
                                                            : {
                                                                  ...getColor(value, 'light'),
                                                                  ...theme.applyStyles('dark', getColor(value, 'dark')),
                                                              }),
                                                        outline: isActive ? outline : undefined,
                                                        outlineOffset: 1,
                                                        '&.Mui-focusVisible': { outline, outlineOffset: 1 },
                                                        '&:hover': { boxShadow: 'inset 0 0 0 2px currentColor' },
                                                    };
                                                }}
                                            >
                                                {value === undefined ? '—' : value.toFixed(3)}
                                            </ButtonBase>
                                        </Box>
                                    </Tooltip>
                                </TableCell>
                            );
                        })}
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}
