import {
    Skeleton,
    TableBody,
    TableCell,
    TableContainer,
    TableRow,
    Table as MuiTable,
    TableHead,
    Paper,
} from '@mui/material';

function ProcessesTableSkeleton({ cols }: { cols: number }) {
    return (
        <TableContainer sx={{ marginTop: '4rem' }} component={Paper} elevation={0}>
            <MuiTable size="small">
                <TableHead>
                    <TableRow>
                        <TableCell colSpan={cols}>
                            <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                        </TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    <TableRow>
                        <TableCell colSpan={cols}>
                            <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell colSpan={cols}>
                            <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell colSpan={cols}>
                            <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell colSpan={cols}>
                            <Skeleton width="100%" height="30px" sx={{ transform: 'none', transformOrigin: '0 0' }} />
                        </TableCell>
                    </TableRow>
                </TableBody>
            </MuiTable>
        </TableContainer>
    );
}

export default ProcessesTableSkeleton;
