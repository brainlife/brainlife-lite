import { useEffect, useState } from 'react';
import {
    Box,
    Button,
    IconButton,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TablePagination,
    TableRow,
    Tooltip,
    Typography,
} from '@mui/material';
import { ChevronRight, Trophy } from 'lucide-react';
import { Batch, formatMetric, MetricGroup } from '@/domains/validation/validationEngine';
import {
    engineTableSx,
    metricDirection,
    metricLabel,
    scoreValue,
} from '@/features/ValidationEngine/enginePresentation';

export default function LeaderboardTable({
    shown,
    columns,
    group,
    sort,
    loading,
    error,
    search,
    selectedSet,
    selectedId,
    rank,
    onOpen,
    onSearchClear,
}: {
    shown: Batch[];
    columns: string[];
    group: MetricGroup;
    sort: string;
    loading: boolean;
    error?: string;
    search: string;
    selectedSet?: string;
    selectedId?: string;
    rank: (batch: Batch) => number | undefined;
    onOpen: (batch: Batch) => void;
    onSearchClear: () => void;
}) {
    const [tablePage, setTablePage] = useState(0);
    const [tableSize, setTableSize] = useState(20);
    const sortArrow = metricDirection(columns[0]) === 'lower' ? '↓' : '↑';
    const currentTablePage = Math.min(tablePage, Math.max(0, Math.ceil(shown.length / tableSize) - 1));
    useEffect(() => {
        setTablePage(0);
    }, [group, sort, search, selectedSet]);
    return (
        <>
            {loading ? (
                <Box role="status" aria-label="Loading leaderboard">
                    {[0, 1, 2].map((i) => (
                        <Skeleton key={i} height={66} sx={{ bgcolor: 'action.hover' }} />
                    ))}
                </Box>
            ) : (
                <Table aria-label="Team leaderboard" sx={engineTableSx}>
                    <TableHead>
                        <TableRow>
                            <TableCell sx={{ width: { xs: 36, sm: 64 } }}>Rank</TableCell>
                            <TableCell>Team / method</TableCell>
                            {columns.map((key, i) => (
                                <TableCell
                                    key={key}
                                    align="right"
                                    sx={{
                                        width: { xs: 88, md: 162 },
                                        display: i ? { xs: 'none', md: 'table-cell' } : undefined,
                                        color: i === 0 ? 'primary.main' : undefined,
                                    }}
                                >
                                    {metricLabel(key)} {i === 0 ? sortArrow : ''}
                                </TableCell>
                            ))}
                            <TableCell sx={{ width: { xs: 28, sm: 42 } }}>
                                <Box
                                    component="span"
                                    sx={{
                                        position: 'absolute',
                                        width: '1px',
                                        height: '1px',
                                        overflow: 'hidden',
                                        clipPath: 'inset(50%)',
                                    }}
                                >
                                    Details
                                </Box>
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {shown.slice(currentTablePage * tableSize, (currentTablePage + 1) * tableSize).map((batch) => (
                            <TableRow key={batch.id} hover selected={selectedId === batch.id}>
                                <TableCell
                                    sx={{
                                        fontVariantNumeric: 'tabular-nums',
                                        fontWeight: 700,
                                        color: rank(batch) === 1 ? '#987018' : 'text.secondary',
                                    }}
                                >
                                    {rank(batch) ? `#${rank(batch)}` : '—'}
                                </TableCell>
                                <TableCell component="th" scope="row" sx={{ minWidth: 0 }}>
                                    <Button
                                        onClick={() => onOpen(batch)}
                                        sx={{
                                            p: 0,
                                            minWidth: 0,
                                            textAlign: 'left',
                                            justifyContent: 'flex-start',
                                            textTransform: 'none',
                                            fontWeight: 650,
                                            color: 'text.primary',
                                            overflowWrap: 'anywhere',
                                            lineHeight: 1.5,
                                        }}
                                    >
                                        {batch.team}
                                    </Button>
                                    {batch.leaderboardHidden && (
                                        <Typography variant="caption" display="block" color="text.secondary">
                                            Hidden · admin only
                                        </Typography>
                                    )}
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{
                                            display: 'block',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            maxWidth: '100%',
                                        }}
                                    >
                                        {batch.description || 'No method description'}
                                    </Typography>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ display: { xs: 'none', sm: 'block' }, mt: 0.3 }}
                                    >
                                        {batch.fileCount} images ·{' '}
                                        {new Date(batch.completedAt || batch.createdAt).toLocaleDateString([], {
                                            month: 'short',
                                            day: 'numeric',
                                            year: 'numeric',
                                        })}
                                    </Typography>
                                </TableCell>
                                {columns.map((key, i) => (
                                    <TableCell
                                        key={key}
                                        align="right"
                                        sx={{
                                            display: i ? { xs: 'none', md: 'table-cell' } : undefined,
                                            fontVariantNumeric: 'tabular-nums',
                                        }}
                                    >
                                        <Tooltip
                                            title={`${batch.summary?.[group]?.[key]?.n || 0} images · mean ± standard deviation`}
                                        >
                                            <Box
                                                component="span"
                                                sx={{
                                                    display: 'inline-flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'flex-end',
                                                }}
                                            >
                                                <Typography
                                                    component="span"
                                                    fontSize=".93rem"
                                                    fontWeight={i === 0 ? 700 : 500}
                                                    color={i === 0 ? 'primary.main' : 'text.primary'}
                                                >
                                                    {scoreValue(batch.summary?.[group]?.[key]) === undefined
                                                        ? '—'
                                                        : formatMetric(batch.summary?.[group]?.[key]?.mean)}
                                                </Typography>
                                                {scoreValue(batch.summary?.[group]?.[key]) !== undefined && (
                                                    <Typography
                                                        component="span"
                                                        variant="caption"
                                                        color="text.secondary"
                                                    >
                                                        ± {formatMetric(batch.summary?.[group]?.[key]?.std)}
                                                    </Typography>
                                                )}
                                                {i === 0 && (
                                                    <Typography
                                                        component="span"
                                                        variant="caption"
                                                        color="text.secondary"
                                                    >
                                                        n={batch.summary?.[group]?.[key]?.n ?? '—'} images
                                                    </Typography>
                                                )}
                                            </Box>
                                        </Tooltip>
                                    </TableCell>
                                ))}
                                <TableCell sx={{ px: '0 !important' }}>
                                    <IconButton
                                        aria-label={`View all scores for ${batch.team}`}
                                        onClick={() => onOpen(batch)}
                                        size="small"
                                    >
                                        <ChevronRight size={17} />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
            {shown.length > 20 && !loading && (
                <TablePagination
                    component="div"
                    count={shown.length}
                    page={currentTablePage}
                    rowsPerPage={tableSize}
                    rowsPerPageOptions={[20, 50, 100]}
                    onPageChange={(_, v) => setTablePage(v)}
                    onRowsPerPageChange={(e) => {
                        setTableSize(Number(e.target.value));
                        setTablePage(0);
                    }}
                    labelRowsPerPage="Teams"
                    sx={{ '& .MuiTablePagination-toolbar': { flexWrap: 'wrap' } }}
                />
            )}
            {!shown.length && !loading && !error && (
                <Box sx={{ py: 6, textAlign: 'center' }}>
                    <Trophy size={26} color="#718096" />
                    <Typography fontWeight={600} mt={1}>
                        {search ? 'No teams match your search' : 'The first results start here'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        {search
                            ? 'Try another team name or clear the search.'
                            : 'Complete an evaluation to add your team’s results.'}
                    </Typography>
                    {search && <Button onClick={() => onSearchClear()}>Clear search</Button>}
                </Box>
            )}
        </>
    );
}
