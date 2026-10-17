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
const TEXT_COLUMN_COUNT = 5;
const LINE_HEIGHT = 12;

const compactFilterSx = {
    flex: '1 1 0',
    minWidth: 0,
    height: 30,
};

const headerCellSx = {
    padding: '4px',
    bgcolor: 'background.paper',
};

const bodyCellSx = (isLastInGroup: boolean) => ({
    padding: '2px 8px !important',
    borderBottom: isLastInGroup ? undefined : 'none',
});

function DataTableLoadingSkeleton({ showAddProjectData = false }: { showAddProjectData?: boolean }) {
    return (
        <Paper elevation={0} sx={{ borderRadius: 2 }}>
            <Stack direction="row" alignItems="center" sx={{ px: 2, pt: 1, pb: 1, gap: 2 }}>
                <Box
                    sx={{
                        display: 'flex',
                        flex: 1,
                        flexWrap: 'nowrap',
                        alignItems: 'center',
                        gap: 2,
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
                {showAddProjectData && (
                    <Skeleton variant="rounded" width={132} height={32} sx={{ flexShrink: 0 }} />
                )}
            </Stack>

            <Box sx={{ display: 'flex', alignItems: 'center', px: 2 }}>
                <Stack direction="row" spacing={0.5} alignItems="center">
                    {Array.from({ length: 5 }, (_, index) => (
                        <Skeleton key={index} variant="circular" width={26} height={26} />
                    ))}
                </Stack>
            </Box>

            <TableContainer
                component={Paper}
                elevation={0}
                className="sleek-scrollbar"
                sx={{ maxHeight: 'calc(100vh - 317px)', overflow: 'auto', px: 2, borderRadius: 1 }}
            >
                <Table size="small" stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ ...headerCellSx, width: '16%' }}>
                                <Skeleton variant="rounded" height={LINE_HEIGHT} width="70%" />
                            </TableCell>
                            <TableCell sx={headerCellSx} />
                            <TableCell sx={headerCellSx} />
                            {Array.from({ length: TEXT_COLUMN_COUNT }, (_, index) => (
                                <TableCell key={index} sx={headerCellSx}>
                                    <Skeleton variant="rounded" height={LINE_HEIGHT} width="50%" />
                                </TableCell>
                            ))}
                            <TableCell sx={headerCellSx} />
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
                                        <TableCell sx={bodyCellSx(isLastInGroup)}>
                                            <Skeleton variant="circular" width={12} height={12} />
                                        </TableCell>
                                        {Array.from({ length: TEXT_COLUMN_COUNT }, (_, index) => (
                                            <TableCell key={index} sx={bodyCellSx(isLastInGroup)}>
                                                <Skeleton variant="rounded" height={LINE_HEIGHT} width="70%" />
                                            </TableCell>
                                        ))}
                                        <TableCell sx={bodyCellSx(isLastInGroup)}>
                                            <Stack direction="row" spacing={0.5}>
                                                <Skeleton variant="circular" width={20} height={20} />
                                                <Skeleton variant="circular" width={20} height={20} />
                                            </Stack>
                                        </TableCell>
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
                }}
            >
                <Skeleton variant="rounded" height={32} width={240} sx={{ ml: 2 }} />
                <Stack direction="row" spacing={3} sx={{ pr: 2 }}>
                    {Array.from({ length: 2 }, (_, index) => (
                        <Stack key={index} spacing={0.5} alignItems="flex-end">
                            <Skeleton variant="rounded" height={8} width={52} />
                            <Skeleton variant="rounded" height={20} width={36} />
                        </Stack>
                    ))}
                </Stack>
            </Box>
        </Paper>
    );
}

export default DataTableLoadingSkeleton;
