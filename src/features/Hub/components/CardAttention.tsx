import PageSection from '@/components/Layout/PageSection';
import { Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardAttention from '../hooks/useDashboardAttention';
import type { DashboardScope } from '../hooks/useDashboardProjects';

// rows shown before "Show all": whole rows only, never one cut in half by a scroll box
const SHOWN = 4;

const HUB_EMPTY =
    'Nothing needs your attention. No failed runs in the last 7 days, no pending agreements, all your resources are up.';

/**
 * What the user can act on now: failed runs, data agreements to accept, resources that are down. With a `scope`,
 * only what concerns that project (pass a `title` and `emptyText` that say so).
 */
function CardAttention({
    scope,
    title = 'Needs your attention',
    emptyText = HUB_EMPTY,
}: {
    scope?: DashboardScope;
    title?: string;
    emptyText?: string;
}) {
    const { items, isLoading } = useDashboardAttention(scope);
    const [showAll, setShowAll] = useState(false);
    const shownItems = showAll ? items : items.slice(0, SHOWN);
    const handleShowAllToggle = () => setShowAll((value) => !value);

    return (
        <PageSection title={title}>
            <Stack spacing={0.5}>
                <Typography variant="caption" color="text.secondary">
                    Failed runs (last 7 days), pending agreements and resources that are down
                </Typography>
                {isLoading ? (
                    <Skeleton variant="rounded" height={220} />
                ) : items.length === 0 ? (
                    <Typography variant="data" color="text.secondary">
                        {emptyText}
                    </Typography>
                ) : (
                    <>
                        <Stack divider={<Box sx={{ borderTop: 1, borderColor: 'divider' }} />}>
                            {shownItems.map((item) => (
                                <Stack
                                    key={item.key}
                                    direction="row"
                                    spacing={1.5}
                                    alignItems="center"
                                    sx={{ py: 0.75 }}
                                >
                                    <Box
                                        sx={{
                                            width: 9,
                                            height: 9,
                                            borderRadius: '50%',
                                            flexShrink: 0,
                                            bgcolor: `${item.severity}.main`,
                                        }}
                                    />
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <Typography variant="body2" noWrap>
                                            {item.title}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" noWrap component="div">
                                            {item.detail}
                                        </Typography>
                                    </Box>
                                    <Button
                                        size="small"
                                        variant={item.severity === 'warning' ? 'contained' : 'text'}
                                        color={item.severity === 'warning' ? 'warning' : 'primary'}
                                        component={RouterLink}
                                        to={item.to}
                                        sx={{
                                            textTransform: 'none',
                                            flexShrink: 0,
                                            bgcolor: item.severity === 'warning' ? undefined : 'action.hover',
                                        }}
                                    >
                                        {item.action}
                                    </Button>
                                </Stack>
                            ))}
                        </Stack>
                        {items.length > SHOWN && (
                            <Button
                                size="small"
                                onClick={handleShowAllToggle}
                                sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
                            >
                                {showAll ? 'Show fewer' : `Show all (${items.length})`}
                            </Button>
                        )}
                    </>
                )}
            </Stack>
        </PageSection>
    );
}

export default CardAttention;
