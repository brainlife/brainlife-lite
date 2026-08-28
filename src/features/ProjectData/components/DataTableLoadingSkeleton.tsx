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
    Typography,
} from '@mui/material';

const GROUPS = [3, 2, 3, 2] as const;
const LINE_COLUMN_COUNT = 7;
const LINE_HEIGHT = 12;

const compactFilterSx = {
    flex: '1 1 0',
    minWidth: 0,
    height: 30,
};

const bodyCellSx = (isLastInGroup: boolean) => ({
    padding: '2px 8px !important',
    borderBottom: isLastInGroup ? undefined : 'none',
});

function DataTableLoadingSkeleton({ showAddProjectData = false }: { showAddProjectData?: boolean }) {
    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: 'nowrap',
                    alignItems: 'center',
                    gap: 2.5,
                    mt: 1,
                    width: '100%',
                    minWidth: 0,
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        flex: '1.4 1 0',
                        minWidth: 0,
                    }}
                >
                    <Skeleton variant="rounded" sx={compactFilterSx} />
                    <Typography
                        component="span"
                        color="text.secondary"
                        sx={{ flexShrink: 0, fontSize: 13, lineHeight: 1, userSelect: 'none' }}
                    >
                        /
                    </Typography>
                    <Skeleton variant="rounded" sx={compactFilterSx} />
                </Box>
                <Skeleton variant="rounded" sx={compactFilterSx} />
                <Skeleton variant="rounded" sx={compactFilterSx} />
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    bgcolor: 'background.paper',
                    py: 1,
                }}
            >
                <Stack direction="row" spacing={0.5} alignItems="center">
                    {Array.from({ length: 7 }, (_, index) => (
                        <Skeleton key={index} variant="rounded" width={26} height={26} />
                    ))}
                </Stack>
                {showAddProjectData && <Skeleton variant="rounded" width={140} height={26} />}
            </Box>

            <TableContainer
                component={Paper}
                elevation={0}
                className="sleek-scrollbar"
                sx={{ maxHeight: 'calc(100vh - 221px)', overflow: 'auto' }}
            >
                <Table size="small" stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ padding: '4px', bgcolor: 'background.paper', width: '16%' }}>
                                <Skeleton variant="rounded" height={LINE_HEIGHT} width="70%" />
                            </TableCell>
                            <TableCell sx={{ padding: '4px', bgcolor: 'background.paper', width: 40 }} />
                            {Array.from({ length: LINE_COLUMN_COUNT }, (_, index) => (
                                <TableCell key={index} sx={{ padding: '4px', bgcolor: 'background.paper' }}>
                                    <Skeleton variant="rounded" height={LINE_HEIGHT} width="50%" />
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {GROUPS.map((groupSize, groupIndex) =>
                            Array.from({ length: groupSize }, (_, indexInGroup) => {
                                const isLastInGroup = indexInGroup === groupSize - 1;

                                return (
                                    <TableRow key={`${groupIndex}-${indexInGroup}`}>
                                        {indexInGroup === 0 && (
                                            <TableCell
                                                rowSpan={groupSize}
                                                sx={{
                                                    padding: '2px 8px !important',
                                                    verticalAlign: 'top',
                                                    width: '16%',
                                                }}
                                            >
                                                <Skeleton variant="rounded" height={LINE_HEIGHT} width="75%" />
                                            </TableCell>
                                        )}
                                        <TableCell sx={bodyCellSx(isLastInGroup)}>
                                            <Skeleton variant="rounded" width={16} height={16} />
                                        </TableCell>
                                        {Array.from({ length: LINE_COLUMN_COUNT }, (_, index) => (
                                            <TableCell key={index} sx={bodyCellSx(isLastInGroup)}>
                                                <Skeleton variant="rounded" height={LINE_HEIGHT} width="70%" />
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            <Box
                sx={{
                    height: 60,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    bgcolor: 'background.paper',
                }}
            >
                <Skeleton variant="rounded" height={LINE_HEIGHT} width={220} />
                <Stack direction="row" spacing={3} sx={{ pr: 1 }}>
                    <Skeleton variant="rounded" height={LINE_HEIGHT} width={48} />
                    <Skeleton variant="rounded" height={LINE_HEIGHT} width={48} />
                </Stack>
            </Box>
        </Box>
    );
}

export default DataTableLoadingSkeleton;
