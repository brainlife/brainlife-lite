import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Drawer,
    FormControlLabel,
    IconButton,
    InputAdornment,
    MenuItem,
    Skeleton,
    Stack,
    Switch,
    Tab,
    Tabs,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { ArrowUpRight, ChevronRight, Eye, EyeOff, Search, Trophy, X } from 'lucide-react';
import { Batch, engineError, formatMetric, METRICS, MetricGroup } from '@/domains/validation/validationEngine';
import {
    batchRank,
    engineFilterSx,
    engineTableSx,
    metricDirection,
    metricLabel,
    metricTabsSx,
    rankedBatches,
    scoreValue,
} from '@/domains/validation/enginePresentation';
import MetricResults from './MetricResults';
import BenchmarkOverview from './BenchmarkOverview';
import ScoringModeHelp from './ScoringModeHelp';
import { LEADERBOARD_LIMIT } from '@/domains/validation/dashboardData';

export default function EngineLeaderboard({
    batches,
    loading,
    error,
    onRetry,
    isAdmin = false,
    onVisibilityChange,
}: {
    batches: Batch[];
    loading: boolean;
    error?: string;
    onRetry?: () => void;
    isAdmin?: boolean;
    onVisibilityChange?: (id: string, hidden: boolean) => Promise<void>;
}) {
    const [group, setGroup] = useState<MetricGroup>('raw');
    const [comparison, setComparison] = useState('');
    const [sort, setSort] = useState('dice');
    const [search, setSearch] = useState('');
    const [details, setDetails] = useState<string>();
    const [historyDetails, setHistoryDetails] = useState<Batch>();
    const [tablePage, setTablePage] = useState(0);
    const [tableSize, setTableSize] = useState(20);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [showHidden, setShowHidden] = useState(false);
    const [confirmHide, setConfirmHide] = useState(false);
    const [saving, setSaving] = useState(false);
    const [visibilityError, setVisibilityError] = useState<string>();
    const visible = batches.filter((batch) => !batch.leaderboardHidden);
    const listed = isAdmin && showHidden ? batches : visible;
    // A comparison key includes the challenge revision, anonymous subjects, datatypes and image metadata.
    // Never mix different comparison keys in a ranked table, including legacy results without a key.
    const sets = [...new Set(listed.map((batch) => batch.comparisonKey || ''))].sort((a, b) =>
        !a ? 1 : !b ? -1 : a.localeCompare(b)
    );
    const selectedSet = sets.includes(comparison) ? comparison : sets[0];
    const sameSet = listed.filter((batch) => (batch.comparisonKey || '') === selectedSet);
    const ranked = rankedBatches(sameSet, group, sort);
    const shown = ranked.filter((batch) => batch.team.toLowerCase().includes(search.trim().toLowerCase()));
    const keys = [
        ...new Set([...METRICS, ...batches.flatMap((batch) => Object.keys(batch.summary?.[group] || {}))]),
    ].filter((key) => metricDirection(key));
    const columns = [sort, ...['dice', 'accuracy', 'precision'].filter((key) => key !== sort)].slice(0, 3);
    const opened =
        batches.find((batch) => batch.id === details) || (historyDetails?.id === details ? historyDetails : undefined);
    const currentTablePage = Math.min(tablePage, Math.max(0, Math.ceil(shown.length / tableSize) - 1));
    useEffect(() => {
        setTablePage(0);
    }, [group, sort, search, selectedSet]);
    const rank = (batch: Batch) => batchRank(batch, sameSet, group, sort);
    const open = (batch: Batch) => {
        setDetails(batch.id);
        setHistoryDetails(batch);
        setDetailsOpen(true);
        setVisibilityError(undefined);
    };
    const changeVisibility = async (id: string, hidden: boolean) => {
        if (!onVisibilityChange || saving) return;
        setSaving(true);
        setVisibilityError(undefined);
        try {
            await onVisibilityChange(id, hidden);
            setConfirmHide(false);
            setDetailsOpen(false);
        } catch (error) {
            setVisibilityError(engineError(error));
        } finally {
            setSaving(false);
        }
    };
    return (
        <Box component="section" aria-label="Leaderboard" sx={{ minWidth: 0 }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                gap={2}
                alignItems={{ sm: 'center' }}
                mb={2}
            >
                <Box>
                    <Stack direction="row" alignItems="center" gap={1.25}>
                        <Typography component="h2" fontSize="1.05rem" fontWeight={700}>
                            Team rankings
                        </Typography>
                        {loading ? (
                            <Skeleton width={48} />
                        ) : !error ? (
                            <Typography variant="caption" color="text.secondary">
                                {shown.filter((row) => !row.leaderboardHidden).length}{' '}
                                {shown.filter((row) => !row.leaderboardHidden).length === 1 ? 'team' : 'teams'}
                            </Typography>
                        ) : null}
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Latest complete submission per team.
                    </Typography>
                </Box>
                <Stack direction="row" gap={0.5} alignItems="center" flexWrap="wrap">
                    <Tabs
                        value={group}
                        onChange={(_, value) => setGroup(value)}
                        aria-label="Metric results"
                        sx={metricTabsSx}
                    >
                        <Tab label="Raw" value="raw" />
                        <Tab label="Neighbor-corrected" value="target_informed_neighbor_corrected" />
                    </Tabs>
                    <ScoringModeHelp compact />
                </Stack>
            </Stack>
            <Stack direction={{ xs: 'column', sm: 'row' }} gap={1} mb={1.5} sx={engineFilterSx}>
                <TextField
                    size="small"
                    placeholder="Find a team"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    inputProps={{ 'aria-label': 'Find a team' }}
                    sx={{ width: { xs: '100%', sm: 240 } }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <Search size={15} />
                            </InputAdornment>
                        ),
                    }}
                />
                <Stack direction="row" gap={1} flexWrap="wrap" sx={{ ml: { sm: 'auto' }, minWidth: 0 }}>
                    {sets.length > 1 && (
                        <TextField
                            select
                            size="small"
                            label="Comparison set"
                            value={selectedSet ?? ''}
                            onChange={(event) => setComparison(event.target.value)}
                            sx={{ minWidth: 160, flex: { xs: '1 1 160px', sm: '0 0 auto' }, width: { sm: 190 } }}
                        >
                            {sets.map((key, index) => (
                                <MenuItem key={key} value={key}>
                                    {key
                                        ? `Set ${index + 1} · ${listed.find((b) => b.comparisonKey === key)?.fileCount} images`
                                        : 'Unspecified conditions'}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}
                    <TextField
                        select
                        size="small"
                        label="Rank by"
                        value={sort}
                        onChange={(event) => setSort(event.target.value)}
                        sx={{ minWidth: 140, flex: { xs: '1 1 140px', sm: '0 0 auto' }, width: { sm: 170 } }}
                    >
                        {keys.map((key) => (
                            <MenuItem key={key} value={key}>
                                {metricLabel(key)}
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>
            </Stack>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                gap={1}
                alignItems={{ sm: 'center' }}
                mb={1.5}
            >
                <Typography variant="caption" color="text.secondary">
                    {metricDirection(sort) === 'lower' ? '↓ Lower' : '↑ Higher'} {metricLabel(sort)} is better · Mean ±
                    standard deviation
                </Typography>
                {isAdmin && (
                    <FormControlLabel
                        sx={{ m: 0, '& .MuiFormControlLabel-label': { fontSize: '.75rem' } }}
                        control={
                            <Switch
                                size="small"
                                checked={showHidden}
                                onChange={(_, checked) => setShowHidden(checked)}
                            />
                        }
                        label="Show hidden results"
                    />
                )}
            </Stack>
            {error && (
                <Alert
                    severity="warning"
                    sx={{ mb: 2 }}
                    action={
                        onRetry ? (
                            <Button size="small" onClick={onRetry}>
                                Retry
                            </Button>
                        ) : undefined
                    }
                >
                    {error} {batches.length ? 'Showing the last available results.' : ''}
                </Alert>
            )}
            {!selectedSet && sameSet.length > 0 && (
                <Alert severity="info" sx={{ mb: 2 }}>
                    These results have unspecified comparison conditions and are not ranked.
                </Alert>
            )}
            {batches.length >= LEADERBOARD_LIMIT && (
                <Alert severity="info" sx={{ mb: 2 }}>
                    Showing the API’s first 1,000 results. Counts and ranks describe this returned set.
                </Alert>
            )}
            <BenchmarkOverview
                key={selectedSet || 'unspecified'}
                scopeRows={sameSet}
                comparisonKey={selectedSet || ''}
                search={search}
                onMetricChange={setSort}
                rows={shown}
                group={group}
                metric={sort}
                loading={loading}
                unavailable={!!error && !batches.length}
                onOpen={open}
            />
            <Typography component="h3" fontSize=".9rem" fontWeight={650} mb={1.25}>
                Leaderboard results
            </Typography>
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
                                    {metricLabel(key)} {i === 0 ? (metricDirection(key) === 'lower' ? '↓' : '↑') : ''}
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
                            <TableRow key={batch.id} hover selected={detailsOpen && details === batch.id}>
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
                                        onClick={() => open(batch)}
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
                                        onClick={() => open(batch)}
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
                    {search && <Button onClick={() => setSearch('')}>Clear search</Button>}
                </Box>
            )}
            <Typography
                variant="caption"
                color="text.secondary"
                display="block"
                sx={{ pt: 2, mt: 1, borderTop: '1px solid', borderColor: 'divider', lineHeight: 1.8 }}
            >
                {group === 'raw'
                    ? 'Raw scores compare predictions directly with the reference.'
                    : 'Scores use target-informed neighbor correction.'}{' '}
                Only matching benchmark revisions and image sets are ranked together. Exact ties share a rank; displayed
                scores are rounded. Incomplete submissions don’t replace previous results.
            </Typography>
            <Drawer
                anchor="right"
                open={!!opened && detailsOpen}
                onClose={() => setDetailsOpen(false)}
                PaperProps={{
                    role: 'dialog',
                    'aria-modal': true,
                    'aria-labelledby': 'team-scores-title',
                    sx: {
                        width: { xs: '100%', sm: 620 },
                        maxWidth: '100%',
                        boxSizing: 'border-box',
                        bgcolor: 'background.paper',
                        color: 'text.primary',
                    },
                }}
            >
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    gap={2}
                    sx={{ px: 3, py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}
                >
                    <Box minWidth={0}>
                        <Typography variant="overline" color="text.secondary" fontSize=".65rem" letterSpacing=".12em">
                            {opened && !batches.some((row) => row.id === opened.id)
                                ? 'Historical submission results'
                                : 'Submission results'}
                        </Typography>
                        <Typography
                            id="team-scores-title"
                            component="h2"
                            fontSize="1.3rem"
                            fontWeight={700}
                            sx={{ overflowWrap: 'anywhere' }}
                        >
                            {opened?.team}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {opened?.fileCount} images ·{' '}
                            {opened && new Date(opened.completedAt || opened.createdAt).toLocaleDateString()}
                        </Typography>
                    </Box>
                    <IconButton aria-label="Close team results" onClick={() => setDetailsOpen(false)}>
                        <X size={20} />
                    </IconButton>
                </Stack>
                <Box sx={{ p: 3, overflowY: 'auto', flex: 1 }}>
                    <Typography variant="subtitle2" mb={0.5}>
                        Method
                    </Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                    >
                        {opened?.description || 'No method description provided.'}
                    </Typography>
                    {opened && (
                        <Box sx={{ mb: 2, pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Submitted {new Date(opened.createdAt).toLocaleString()}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Completed{' '}
                                {opened.completedAt ? new Date(opened.completedAt).toLocaleString() : 'Not recorded'}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                display="block"
                                sx={{ overflowWrap: 'anywhere' }}
                            >
                                Comparison set: {opened.comparisonKey || 'Unspecified'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                                Rankings use the current configured benchmark and workflow versions.
                            </Typography>
                        </Box>
                    )}
                    {opened && <MetricResults key={`${opened.id}-${group}`} batch={opened} initialGroup={group} />}
                    {isAdmin && opened && batches.some((row) => row.id === opened.id) && onVisibilityChange && (
                        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                            {opened.leaderboardHidden && (
                                <Alert severity="info" sx={{ mb: 1 }}>
                                    This result is hidden from the leaderboard.
                                </Alert>
                            )}
                            <Button
                                startIcon={opened.leaderboardHidden ? <Eye size={16} /> : <EyeOff size={16} />}
                                disabled={saving}
                                onClick={() => {
                                    setVisibilityError(undefined);
                                    if (opened.leaderboardHidden) void changeVisibility(opened.id, false);
                                    else setConfirmHide(true);
                                }}
                            >
                                {saving
                                    ? 'Saving…'
                                    : opened.leaderboardHidden
                                      ? 'Restore to leaderboard'
                                      : 'Hide from leaderboard'}
                            </Button>
                            {visibilityError && !confirmHide && <Alert severity="error">{visibilityError}</Alert>}
                        </Box>
                    )}
                </Box>
                {opened?.projectId && (
                    <Box sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
                        <Button
                            component={RouterLink}
                            to={`/projects/${opened.projectId}/data`}
                            endIcon={<ArrowUpRight size={16} />}
                        >
                            Open team project
                        </Button>
                    </Box>
                )}
            </Drawer>
            <Dialog
                open={confirmHide && !!opened}
                onClose={() => !saving && setConfirmHide(false)}
                maxWidth="xs"
                fullWidth
                aria-labelledby="hide-result-title"
            >
                <DialogTitle id="hide-result-title">Hide {opened?.team} from the leaderboard?</DialogTitle>
                <DialogContent>
                    <Typography variant="body2">
                        This submission’s scores will be hidden. Its projects and evaluation history stay available.
                        Older scores won’t replace it. A new completed submission can appear again.
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 1 }}>
                        You can restore this result using Show hidden results.
                    </Typography>
                    {visibilityError && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {visibilityError}
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button disabled={saving} onClick={() => setConfirmHide(false)}>
                        Cancel
                    </Button>
                    <Button
                        variant="contained"
                        disabled={saving}
                        onClick={() => opened && void changeVisibility(opened.id, true)}
                    >
                        {saving ? 'Saving…' : 'Hide result'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
