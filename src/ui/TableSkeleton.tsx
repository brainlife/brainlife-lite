import { Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

const COLUMN_COUNT = 4;
const ROW_COUNT = 5;

function TableSkeleton() {
    const columns = [...Array(COLUMN_COUNT).keys()];
    return (
        <TableContainer>
            <Table>
                <TableHead>
                    <TableRow>
                        {columns.map((column) => (
                            <TableCell key={column}>
                                <Skeleton variant="rounded" height={30} />
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {[...Array(ROW_COUNT).keys()].map((row) => (
                        <TableRow key={row}>
                            {columns.map((column) => (
                                <TableCell key={column} sx={{ px: 0 }}>
                                    <Skeleton variant="rectangular" height={30} />
                                </TableCell>
                            ))}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default TableSkeleton;
