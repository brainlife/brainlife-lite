import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    FormControlLabel,
    InputAdornment,
    MenuItem,
    Skeleton,
    Stack,
    Switch,
    Tab,
    Tabs,
    TextField,
    Typography,
} from '@mui/material';
import { Search } from 'lucide-react';
import { Batch, MetricGroup } from '@/domains/validation/validationEngine';
import {
    batchRank,
    engineFilterSx,
    metricDirection,
    metricLabel,
    metricTabsSx,
} from '@/features/ValidationEngine/enginePresentation';
import { deriveLeaderboard } from '@/features/ValidationEngine/Leaderboard/leaderboard.helpers';
import { LEADERBOARD_LIMIT } from '@/features/ValidationEngine/dashboardData';
import BenchmarkOverview from './BenchmarkOverview';
import ScoringModeHelp from '@/features/ValidationEngine/ScoringModeHelp';
import LeaderboardDrawer from './LeaderboardDrawer';
import LeaderboardTable from './LeaderboardTable';

function TeamCount({ batches, loading, error }: { batches: Batch[]; loading: boolean; error?: string }) {
    if (loading) return <Skeleton width={48} />;
    if (error) return null;
    const count = batches.filter((batch) => !batch.leaderboardHidden).length;
    return (
        <Typography variant="caption" color="text.secondary">
            {count} {count === 1 ? 'team' : 'teams'}
        </Typography>
    );
}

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
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [showHidden, setShowHidden] = useState(false);
    const [visibilityError, setVisibilityError] = useState<string>();
    const { listed, sets, selectedSet, sameSet, shown, keys, columns } = deriveLeaderboard({
        batches,
        isAdmin,
        showHidden,
        comparison,
        group,
        sort,
        search,
    });
    const opened =
        batches.find((batch) => batch.id === details) || (historyDetails?.id === details ? historyDetails : undefined);
    const handleBatchOpen = (batch: Batch) => {
        setDetails(batch.id);
        setHistoryDetails(batch);
        setDetailsOpen(true);
        setVisibilityError(undefined);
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
                        <TeamCount batches={shown} loading={loading} error={error} />
                    </Stack>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        Latest complete submission per team.
                    </Typography>
                </Box>
                <Stack direction="row" gap={0.5} alignItems="center" flexWrap="wrap">
                    <Tabs
                        value={group}
                        onChange={(_, value: MetricGroup) => setGroup(value)}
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
                onOpen={handleBatchOpen}
            />
            <Typography component="h3" fontSize=".9rem" fontWeight={650} mb={1.25}>
                Leaderboard results
            </Typography>
            <LeaderboardTable
                shown={shown}
                columns={columns}
                group={group}
                sort={sort}
                loading={loading}
                error={error}
                search={search}
                selectedSet={selectedSet}
                selectedId={detailsOpen ? details : undefined}
                rank={(batch) => batchRank(batch, sameSet, group, sort)}
                onOpen={handleBatchOpen}
                onSearchClear={() => setSearch('')}
            />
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
            <LeaderboardDrawer
                openedBatch={opened}
                open={detailsOpen}
                group={group}
                batches={batches}
                isAdmin={isAdmin}
                visibilityError={visibilityError}
                onVisibilityErrorChange={setVisibilityError}
                onVisibilityChange={onVisibilityChange}
                onClose={() => setDetailsOpen(false)}
            />
        </Box>
    );
}
