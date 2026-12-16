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
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function ProcessesTableSkeleton({ cols }: { cols: number }) {
    return (
        <TableContainer
            component={Paper}
            elevation={0}
            sx={{
                ...sleekScrollbarSx,
                width: '100%',
                borderRadius: 1,
                px: 2,
                maxHeight: 'calc(100vh - 330px)',
                overflow: 'auto',
            }}
        >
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
