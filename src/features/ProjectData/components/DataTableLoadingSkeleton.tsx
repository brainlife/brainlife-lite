import {
    Box,
    Paper,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';

const SKELETON_COLUMN_WIDTHS = ['8%', '16%', '14%', '12%', '10%', '16%', '14%', '10%'];

function DataTableLoadingSkeleton() {
    return (
        <Box sx={{ mt: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1,
                    mb: 0.5,
                }}
            >
                <Skeleton variant="rounded" width={180} height={28} />
                <Skeleton variant="rounded" width={180} height={32} />
            </Box>

            <TableContainer component={Paper} elevation={0}>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            {SKELETON_COLUMN_WIDTHS.map((width, index) => (
                                <TableCell key={`head-${index}`} sx={{ width, py: 1.25 }}>
                                    <Skeleton variant="rounded" height={16} width="70%" />
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {Array.from({ length: 10 }, (_, rowIndex) => (
                            <TableRow key={rowIndex}>
                                {SKELETON_COLUMN_WIDTHS.map((width, colIndex) => (
                                    <TableCell key={`${rowIndex}-${colIndex}`} sx={{ width, py: 1.25 }}>
                                        <Skeleton
                                            variant="rounded"
                                            height={14}
                                            width={`${55 + ((rowIndex + colIndex) % 4) * 10}%`}
                                        />
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box
                sx={{
                    height: 60,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                }}
            >
                <Stack direction="row" spacing={1} alignItems="center">
                    <Skeleton variant="text" width={80} height={18} />
                    <Skeleton variant="rounded" width={100} height={32} />
                </Stack>
                <Stack spacing={0.5} alignItems="flex-end">
                    <Skeleton variant="text" width={96} height={16} />
                    <Skeleton variant="text" width={40} height={18} />
                </Stack>
            </Box>
        </Box>
    );
}

export default DataTableLoadingSkeleton;
