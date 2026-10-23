import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    FormControlLabel,
    LinearProgress,
    MenuItem,
    Paper,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { ArrowUpRight, ChevronRight, Eye, EyeOff, Trophy, X } from 'lucide-react';
import { Batch, engineError, formatMetric, formatSummary, METRICS, MetricGroup } from './validationEngine';

const lowerIsBetter = new Set(['fpr', 'fdr', 'fp_fraction', 'fn_fraction']);
const label = (key: string) =>
    key === 'iou' ? 'IoU' : key.replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
const grid = {
    display: 'grid',
    gridTemplateColumns: {
        xs: '32px minmax(0, 1fr) auto',
        md: '36px minmax(140px, 1.5fr) repeat(3, minmax(0, 1fr)) 42px',
    },
    gap: { xs: 1, md: 2 },
    alignItems: 'center',
};
export default function EngineLeaderboard({
    batches,
    loading,
    error,
    isAdmin = false,
    onVisibilityChange,
}: {
    batches: Batch[];
    loading: boolean;
    error?: string;
    isAdmin?: boolean;
    onVisibilityChange?: (id: string, hidden: boolean) => Promise<void>;
}) {
    const [group, setGroup] = useState<MetricGroup>('raw');
    const [comparison, setComparison] = useState('');
    const [sort, setSort] = useState('dice');
    const [details, setDetails] = useState<string>();
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [showHidden, setShowHidden] = useState(false);
    const [confirmHide, setConfirmHide] = useState(false);
    const [saving, setSaving] = useState(false);
    const [visibilityError, setVisibilityError] = useState<string>();
    const visible = batches.filter((batch) => !batch.leaderboardHidden);
    const listed = isAdmin && showHidden ? batches : visible;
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
    const sets = [
        ...new Map(listed.map((batch) => [batch.comparisonKey, `${batch.fileCount} images · ${batch.team}`])).entries(),
    ];
    const selectedSet = comparison || (sets.length === 1 ? sets[0][0] : '');
    const keys = [...new Set([...METRICS, ...batches.flatMap((batch) => Object.keys(batch.summary?.[group] || {}))])];
    const columns = [sort, ...['dice', 'accuracy', 'precision'].filter((key) => key !== sort)].slice(0, 3);
    const ranked = listed
        .filter((batch) => !selectedSet || batch.comparisonKey === selectedSet)
        .slice()
        .sort((a, b) => {
            const x = a.summary?.[group]?.[sort]?.mean,
                y = b.summary?.[group]?.[sort]?.mean;
            if (x == null) return y == null ? 0 : 1;
            if (y == null) return -1;
            return lowerIsBetter.has(sort) ? x - y : y - x;
        });
    const rankable = [...METRICS, ...lowerIsBetter].includes(sort);
    const opened = batches.find((batch) => batch.id === details);
    const rank = (batch: Batch) => {
        const score = batch.summary?.[group]?.[sort]?.mean;
        if (batch.leaderboardHidden || !selectedSet || !rankable || score == null) return '—';
        return (
            1 +
            ranked.filter((other) => {
                const value = other.summary?.[group]?.[sort]?.mean;
                return (
                    !other.leaderboardHidden &&
                    value != null &&
                    (lowerIsBetter.has(sort) ? value < score : value > score)
                );
            }).length
        );
    };
    return (
        <Paper
            component="section"
            aria-label="Leaderboard"
            variant="outlined"
            sx={{ p: { xs: 2, md: 3 }, borderRadius: 3, minWidth: 0 }}
        >
            <Stack direction="row" gap={1.5} alignItems="center">
                <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#fff5df', color: '#987018', display: 'flex' }}>
                    <Trophy size={21} />
                </Box>
                <Box>
                    <Typography variant="h6" fontWeight={700}>
                        Leaderboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Each team’s latest complete submission.
                    </Typography>
                </Box>
                <Chip
                    size="small"
                    label={`${visible.length} ${visible.length === 1 ? 'team' : 'teams'}`}
                    sx={{ ml: 'auto' }}
                />
            </Stack>
            {isAdmin && (
                <FormControlLabel
                    sx={{ mt: 1 }}
                    control={
                        <Switch size="small" checked={showHidden} onChange={(_, checked) => setShowHidden(checked)} />
                    }
                    label="Show hidden results"
                />
            )}
            <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" gap={2} sx={{ my: 2 }}>
                <Tabs
                    value={group}
                    onChange={(_, value) => setGroup(value)}
                    aria-label="Metric results"
                    sx={{ minHeight: 40, '& .MuiTab-root': { minHeight: 40, px: 2 } }}
                >
                    <Tab label="Raw" value="raw" />
                    <Tab label="Neighbor-corrected" value="target_informed_neighbor_corrected" />
                </Tabs>
                <Stack direction="row" gap={1} sx={{ width: { xs: '100%', md: 'auto' } }}>
                    {sets.length > 1 && (
                        <TextField
                            select
                            size="small"
                            label="Compare same images"
                            value={selectedSet}
                            onChange={(event) => setComparison(event.target.value)}
                            sx={{ flex: 1, minWidth: 0, width: { md: 210 } }}
                        >
                            <MenuItem value="">All sets · no ranking</MenuItem>
                            {sets.map(([key, name]) => (
                                <MenuItem key={key} value={key}>
                                    {name}
                                </MenuItem>
                            ))}
                        </TextField>
                    )}
                    <TextField
                        select
                        size="small"
                        label="Sort by"
                        value={sort}
                        onChange={(event) => setSort(event.target.value)}
                        sx={{ minWidth: 140, flex: { xs: 1, md: 'none' } }}
                    >
                        {keys.map((key) => (
                            <MenuItem key={key} value={key}>
                                {label(key)}
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                {group === 'raw'
                    ? 'Direct comparison with the reference. Higher Dice means closer overlap.'
                    : 'Scores after target-informed neighbor correction.'}{' '}
                Scores show average ± variation across images.
            </Typography>
            {error && <Alert severity="warning">{error}</Alert>}
            {loading && <LinearProgress aria-label="Loading leaderboard" />}
            {!!ranked.length && (
                <Box sx={{ ...grid, display: { xs: 'none', md: 'grid' }, px: 2, pb: 1, color: 'text.secondary' }}>
                    <Typography variant="caption">Rank</Typography>
                    <Typography variant="caption">Team</Typography>
                    {columns.map((key) => (
                        <Typography key={key} variant="caption" textAlign="right">
                            {label(key)}
                        </Typography>
                    ))}
                    <Box />
                </Box>
            )}
            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {ranked.map((batch) => (
                    <Box
                        component="li"
                        key={batch.id}
                        sx={{
                            ...grid,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2,
                            p: 2,
                            transition: 'background-color 150ms',
                            '&:hover': { bgcolor: 'action.hover' },
                        }}
                    >
                        <Typography fontWeight={800} color={rank(batch) === 1 ? '#987018' : 'text.secondary'}>
                            {rank(batch) === '—' ? '—' : `#${rank(batch)}`}
                        </Typography>
                        <Box minWidth={0}>
                            <Typography fontWeight={700} sx={{ overflowWrap: 'anywhere' }}>
                                {batch.team}
                            </Typography>
                            {batch.leaderboardHidden && <Chip size="small" label="Hidden · admin only" />}
                            <Typography variant="caption" color="text.secondary">
                                {batch.fileCount} images ·{' '}
                                {new Date(batch.completedAt || batch.createdAt).toLocaleDateString([], {
                                    month: 'short',
                                    day: 'numeric',
                                })}
                            </Typography>
                        </Box>
                        <Box sx={{ display: { xs: 'flex', md: 'none' }, justifyContent: 'flex-end' }}>
                            <IconButton
                                aria-label={`View all scores for ${batch.team}`}
                                onClick={() => {
                                    setDetails(batch.id);
                                    setDetailsOpen(true);
                                }}
                            >
                                <ChevronRight size={19} />
                            </IconButton>
                        </Box>
                        {columns.map((key, index) => (
                            <Box
                                key={key}
                                sx={{
                                    gridColumn: {
                                        xs: '1 / -1',
                                        md: 'auto',
                                    },
                                    display: { xs: 'flex', md: 'block' },
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: 1,
                                    textAlign: { xs: 'left', md: 'right' },
                                    ...(index === 0 && { color: 'primary.main' }),
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ display: { xs: 'block', md: 'none' } }}
                                >
                                    {label(key)}
                                </Typography>
                                <Tooltip
                                    title={`${batch.summary?.[group]?.[key]?.n || 0} images · mean ± standard deviation`}
                                >
                                    <Typography
                                        component="span"
                                        fontWeight={index === 0 ? 750 : 500}
                                        sx={{
                                            fontVariantNumeric: 'tabular-nums',
                                            fontSize: index === 0 ? '1rem' : '.85rem',
                                            whiteSpace: 'normal',
                                            overflowWrap: 'anywhere',
                                            minWidth: 0,
                                        }}
                                    >
                                        {formatSummary(batch.summary?.[group]?.[key])}
                                    </Typography>
                                </Tooltip>
                            </Box>
                        ))}
                        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                            <Tooltip title="All scores and method">
                                <IconButton
                                    aria-label={`View all scores for ${batch.team}`}
                                    onClick={() => {
                                        setDetails(batch.id);
                                        setDetailsOpen(true);
                                    }}
                                >
                                    <ChevronRight size={19} />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>
                ))}
            </Stack>
            {!ranked.length && !loading && !error && (
                <Box sx={{ textAlign: 'center', py: 4, bgcolor: 'action.hover', borderRadius: 2 }}>
                    <Trophy size={28} color="#9aa8b8" />
                    <Typography fontWeight={600} mt={1}>
                        The first results start here
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Teams appear once every file has been evaluated and their scores are combined.
                    </Typography>
                </Box>
            )}
            <Typography variant="caption" color="text.secondary" display="block" mt={2}>
                {!selectedSet && sets.length > 1 ? 'Choose the same image set to compare ranks. ' : ''}Open a team for
                all metrics and its method. Each image counts equally; incomplete submissions don’t replace a previous
                result.
            </Typography>
            <Dialog
                open={!!opened && detailsOpen}
                onClose={() => setDetailsOpen(false)}
                fullWidth
                maxWidth="md"
                aria-labelledby="team-scores-title"
            >
                <DialogTitle component="div">
                    <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
                        <Box minWidth={0}>
                            <Typography
                                id="team-scores-title"
                                variant="h6"
                                fontWeight={700}
                                sx={{ overflowWrap: 'anywhere' }}
                            >
                                {opened?.team}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {opened?.fileCount} images ·{' '}
                                {group === 'raw' ? 'Raw scores' : 'Target-informed neighbor-corrected scores'}
                            </Typography>
                        </Box>
                        <IconButton aria-label="Close team results" onClick={() => setDetailsOpen(false)}>
                            <X />
                        </IconButton>
                    </Stack>
                </DialogTitle>
                <DialogContent dividers>
                    {isAdmin && opened && onVisibilityChange && (
                        <Box sx={{ mb: 2 }}>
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
                    <Typography variant="subtitle2">Method</Typography>
                    <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ mb: 3, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}
                    >
                        {opened?.description}
                    </Typography>
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, minmax(0, 1fr))' },
                            gap: 1.5,
                        }}
                    >
                        {Object.entries(opened?.summary?.[group] || {}).map(([key, value]) => (
                            <Box key={key} sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
                                <Typography variant="body2" color="text.secondary">
                                    {label(key)}
                                </Typography>
                                <Typography
                                    fontSize="1.2rem"
                                    fontWeight={750}
                                    sx={{ fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}
                                >
                                    {value.n ? formatMetric(value.mean) : '—'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {value.n
                                        ? `± ${formatMetric(value.std)} · ${value.n} images`
                                        : 'No score available'}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                    {opened?.projectId && (
                        <Button
                            component={RouterLink}
                            to={`/projects/${opened.projectId}/data`}
                            endIcon={<ArrowUpRight size={16} />}
                            sx={{ mt: 2 }}
                        >
                            Open public results
                        </Button>
                    )}
                    <Typography variant="caption" display="block" color="text.secondary" mt={2}>
                        ± is the standard deviation: how much scores vary between images. A dash means no score is
                        available.
                    </Typography>
                </DialogContent>
            </Dialog>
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
        </Paper>
    );
}
