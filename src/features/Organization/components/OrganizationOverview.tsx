import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import PageSection from '@/components/Layout/PageSection';
import StatTile from '@/components/StatTile';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { attentionItems, overviewTiles, shares } from './OrganizationOverview.helpers';
import { chartColors } from '@/app/theme';
import OrganizationAttention from './OrganizationAttention';
import OrganizationProcessing from './OrganizationProcessing';
import OrganizationProgressTable from './OrganizationProgressTable';
import ShareBar from './ShareBar';

const APP_LIMIT = 5;

/** A director's view of a lab or center: headline numbers, what needs attention, protocols, Apps and study progress. */
function OrganizationOverview({
    organizationId,
    kind,
    protocolCount,
    onProtocolsOpen,
}: {
    organizationId: string;
    kind: 'lab' | 'center';
    protocolCount: number;
    onProtocolsOpen: () => void;
}) {
    const { data: summary, isLoading, isError } = useQuery(organizationQueries.summary(organizationId));

    if (isLoading) {
        return (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 1 }}>
                {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} variant="rounded" height={118} />
                ))}
            </Box>
        );
    }
    if (isError || !summary) return <Alert severity="error">There was an error loading the overview.</Alert>;

    const { totals, rows } = summary;
    const labCount = rows.filter((row) => row.kind === 'lab').length;
    const topApps = summary.apps.slice(0, APP_LIMIT);
    const mostRuns = topApps[0]?.runs ?? 0;
    const visitTypes = totals.visit_types;

    return (
        <Stack spacing={1}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(5, minmax(0, 1fr))' },
                    gap: 1,
                }}
            >
                {overviewTiles(totals, kind, labCount, rows.length - labCount).map((tile) => (
                    <StatTile key={tile.label} {...tile} />
                ))}
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 1 }}>
                <OrganizationAttention items={attentionItems(rows)} kind={kind} />
                <Stack spacing={1}>
                    <Box>
                        <PageSection
                            title={kind === 'center' ? 'Center protocols' : 'Lab protocols'}
                            action={
                                <Button size="small" onClick={onProtocolsOpen} sx={{ textTransform: 'none' }}>
                                    Open
                                </Button>
                            }
                        >
                            <Typography sx={{ fontSize: 'h3.fontSize', fontVariantNumeric: 'tabular-nums' }}>
                                {protocolCount}
                            </Typography>
                            <Typography variant="data" color="text.secondary" component="div">
                                {`${visitTypes.total} visit types use them`}
                                {visitTypes.older ? ` · ${visitTypes.older} on an older version` : ' · all current'}
                            </Typography>
                            <Box sx={{ mt: 1 }}>
                                <ShareBar
                                    parts={shares([
                                        {
                                            label: 'current',
                                            value: visitTypes.total - visitTypes.older,
                                            color: chartColors[0],
                                        },
                                        { label: 'older version', value: visitTypes.older, color: chartColors[2] },
                                    ])}
                                />
                            </Box>
                        </PageSection>
                    </Box>
                    <Box sx={{ flexGrow: 1 }}>
                        <PageSection title="Most used Apps">
                            {topApps.length === 0 ? (
                                <Typography variant="data" color="text.secondary">
                                    No App has run here yet.
                                </Typography>
                            ) : (
                                <Stack spacing={0.75} sx={{ pt: 0.5 }}>
                                    {topApps.map((app) => (
                                        <Box key={app.app}>
                                            <Stack direction="row" justifyContent="space-between" spacing={1}>
                                                <Typography variant="body2" noWrap>
                                                    {app.name ?? 'Removed App'}
                                                </Typography>
                                                <Typography variant="data" color="text.secondary">
                                                    {app.runs.toLocaleString()} runs
                                                </Typography>
                                            </Stack>
                                            <ShareBar
                                                height={4}
                                                parts={[
                                                    {
                                                        label: 'runs',
                                                        share: app.runs / mostRuns,
                                                        color: chartColors[1],
                                                    },
                                                ]}
                                            />
                                        </Box>
                                    ))}
                                </Stack>
                            )}
                        </PageSection>
                    </Box>
                </Stack>
            </Box>
            <OrganizationProcessing organizationId={organizationId} pipelines={totals.pipelines} />
            <OrganizationProgressTable rows={rows} kind={kind} />
        </Stack>
    );
}

export default OrganizationOverview;
