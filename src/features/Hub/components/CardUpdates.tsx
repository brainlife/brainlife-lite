import PageSection from '@/components/Layout/PageSection';
import { Alert, Box, Button, CircularProgress, Link, Typography } from '@mui/material';
import { useState } from 'react';
import useAutomationStatus from '../hooks/useAutomationStatus';
import { useRecentTaskUpdates } from '../hooks/useRecentTaskUpdates';
import './Card.styles.css';
import CardAutomationsListItem from './CardAutomationsListItem';
import CardLatestUpdatesItem from './CardLatestUpdatesItem';

const UPDATES_VIEW_STORAGE_KEY = 'hub-updates-view';

const periods: Array<{ key: 'today' | 'yesterday' | 'pastWeek' | 'pastMonth'; label: string }> = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'pastWeek', label: 'Last 7 Days' },
    { key: 'pastMonth', label: 'Last 30 Days' },
];

const maxNumUpdatesToShow = 5;

type UpdatesView = 'latest' | 'automations';

function LatestUpdates() {
    const { data, isLoading, isError } = useRecentTaskUpdates();
    const [expandedPeriods, setExpandedPeriods] = useState<Set<string>>(new Set());

    const toggleExpand = (periodKey: string) => {
        setExpandedPeriods((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(periodKey)) {
                newSet.delete(periodKey);
            } else {
                newSet.add(periodKey);
            }
            return newSet;
        });
    };

    // data stays null when the user has no projects/instances, because the dependent queries never run
    const hasNoRecentUpdates = !data || periods.every(({ key }) => !data[key] || data[key].length === 0);

    return (
        <Box
            sx={{
                overflowY: 'auto',
                flex: 1,
                minHeight: 0,
            }}
            className="sleek-scrollbar"
        >
            {isLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {isError && (
                <Alert severity="error" sx={{ mt: 2 }}>
                    Failed to load recent updates
                </Alert>
            )}

            {!isLoading && !isError && (
                <>
                    {!hasNoRecentUpdates &&
                        periods.map(({ key, label }) => {
                            const updates = data?.[key];
                            if (!updates || updates.length === 0) return null;

                            const isExpanded = expandedPeriods.has(key);
                            const displayedUpdates = isExpanded ? updates : updates.slice(0, maxNumUpdatesToShow);
                            const hasMore = updates.length > maxNumUpdatesToShow;

                            return (
                                <Box key={key}>
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{
                                            py: 0.5,
                                            mb: 0.5,
                                            display: 'block',
                                            textTransform: 'uppercase',
                                            position: 'sticky',
                                            top: 0,
                                            bgcolor: 'background.paper',
                                            zIndex: 9,
                                        }}
                                    >
                                        {label}
                                    </Typography>
                                    {displayedUpdates.map((update, updateIdx) => (
                                        <Box key={updateIdx} mb={1}>
                                            <CardLatestUpdatesItem update={update} />
                                        </Box>
                                    ))}
                                    {hasMore && (
                                        <Link
                                            component="button"
                                            variant="body2"
                                            onClick={() => toggleExpand(key)}
                                            sx={{
                                                display: 'block',
                                                mt: 0.5,
                                                mb: 1,
                                                ml: 2,
                                                textDecoration: 'none',
                                                color: 'primary.main',
                                                fontWeight: 500,
                                                cursor: 'pointer',
                                                border: 'none',
                                                background: 'none',
                                                padding: 0,
                                                '&:hover': {
                                                    textDecoration: 'underline',
                                                },
                                            }}
                                        >
                                            {isExpanded
                                                ? 'Show less'
                                                : `See ${updates.length - maxNumUpdatesToShow} more`}
                                        </Link>
                                    )}
                                </Box>
                            );
                        })}

                    {hasNoRecentUpdates && (
                        <Box sx={{ py: 4, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                No recent updates
                            </Typography>
                        </Box>
                    )}
                </>
            )}
        </Box>
    );
}

function Automations() {
    const { data, isLoading, isError } = useAutomationStatus();

    return (
        <Box
            sx={{
                overflowY: 'auto',
                flex: 1,
                minHeight: 0,
            }}
            className="sleek-scrollbar"
        >
            {isLoading && (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                    <CircularProgress />
                </Box>
            )}

            {isError && (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography color="error">Error loading automation status</Typography>
                </Box>
            )}

            {!isLoading && !isError && data && (
                <>
                    {data.map((status) => (
                        <CardAutomationsListItem key={status.id} status={status} />
                    ))}
                    {data.length === 0 && (
                        <Box sx={{ textAlign: 'center', py: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                No automation rules found
                            </Typography>
                        </Box>
                    )}
                </>
            )}
        </Box>
    );
}

function CardUpdates() {
    const [view, setView] = useState<UpdatesView>(() => {
        try {
            return localStorage.getItem(UPDATES_VIEW_STORAGE_KEY) === 'automations' ? 'automations' : 'latest';
        } catch {
            return 'latest';
        }
    });

    const toggleView = () => {
        const nextView: UpdatesView = view === 'latest' ? 'automations' : 'latest';
        setView(nextView);
        try {
            localStorage.setItem(UPDATES_VIEW_STORAGE_KEY, nextView);
        } catch {
            // ignore
        }
    };

    return (
        <PageSection
            title="Updates"
            action={
                <Button size="small" onClick={toggleView} color="secondary" sx={{ fontSize: '10px' }}>
                    View {view === 'latest' ? 'automations' : 'latest updates'}
                </Button>
            }
        >
            {view === 'latest' ? <LatestUpdates /> : <Automations />}
        </PageSection>
    );
}

export default CardUpdates;
