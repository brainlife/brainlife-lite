import { Box, Button, Checkbox, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

export type ChartDataRow = {
    id: string;
    name: string;
    mean: string;
    sd: string;
    n: number;
    checked: boolean;
    checkDisabled: boolean;
};

export default function ChartDataTable({
    ariaLabel,
    nameHeader,
    emptyText,
    getCompareLabel,
    rows,
    onToggle,
    onOpen,
}: {
    ariaLabel: string;
    nameHeader: string;
    emptyText: string;
    getCompareLabel: (name: string) => string;
    rows: ChartDataRow[];
    onToggle: (id: string) => void;
    onOpen: (id: string) => void;
}) {
    return (
        <TableContainer>
            <Table
                size="small"
                aria-label={ariaLabel}
                sx={{ tableLayout: 'fixed', '& th, & td': { px: 0.5, py: 0.75, fontSize: '.72rem' } }}
            >
                <TableHead>
                    <TableRow>
                        <TableCell sx={{ width: 32 }}>
                            <Box
                                component="span"
                                sx={{
                                    position: 'absolute',
                                    width: 1,
                                    height: 1,
                                    overflow: 'hidden',
                                    clipPath: 'inset(50%)',
                                }}
                            >
                                Compare
                            </Box>
                        </TableCell>
                        <TableCell>{nameHeader}</TableCell>
                        <TableCell align="right" sx={{ width: 58 }}>
                            Mean
                        </TableCell>
                        <TableCell align="right" sx={{ width: 58 }}>
                            SD
                        </TableCell>
                        <TableCell align="right" sx={{ width: 30 }}>
                            n
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row) => (
                        <TableRow key={row.id} selected={row.checked}>
                            <TableCell>
                                <Checkbox
                                    size="small"
                                    checked={row.checked}
                                    disabled={row.checkDisabled}
                                    onChange={() => onToggle(row.id)}
                                    inputProps={{ 'aria-label': getCompareLabel(row.name) }}
                                    sx={{ p: 0.25 }}
                                />
                            </TableCell>
                            <TableCell>
                                <Button
                                    onClick={() => onOpen(row.id)}
                                    sx={{
                                        p: 0,
                                        minWidth: 0,
                                        maxWidth: '100%',
                                        justifyContent: 'flex-start',
                                        fontSize: '.72rem',
                                    }}
                                >
                                    <Box
                                        component="span"
                                        sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                                    >
                                        {row.name}
                                    </Box>
                                </Button>
                            </TableCell>
                            <TableCell align="right">{row.mean}</TableCell>
                            <TableCell align="right">{row.sd}</TableCell>
                            <TableCell align="right">{row.n}</TableCell>
                        </TableRow>
                    ))}
                    {!rows.length && (
                        <TableRow>
                            <TableCell colSpan={5}>{emptyText}</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </TableContainer>
    );
}
