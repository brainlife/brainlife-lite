import { Alert, Box, CircularProgress, Divider, Icon, Link, Paper, Typography } from '@mui/material';
import { Activity } from 'lucide-react';
import { useState } from 'react';
import { useRecentTaskUpdates } from '../hooks/useRecentTaskUpdates';
import './Card.styles.css';
import CardLatestUpdatesItem from './CardLatestUpdatesItem';

const periods: Array<{ key: 'today' | 'yesterday' | 'pastWeek' | 'pastMonth'; label: string }> = [
    { key: 'today', label: 'Today' },
    { key: 'yesterday', label: 'Yesterday' },
    { key: 'pastWeek', label: 'Last 7 Days' },
    { key: 'pastMonth', label: 'Last 30 Days' },
];

const maxNumUpdatesToShow = 5;

function CardLatestUpdates() {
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

    const hasNoRecentUpdates = data && periods.every(({ key }) => !data[key] || data[key].length === 0);

    return (
        <Paper
            sx={{
                boxSizing: 'border-box',
                width: '100%',
                height: '100%',
                padding: '1rem',
                borderTop: '4px solid',
                borderTopColor: 'primary.main',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center' }} mb={2}>
                <Icon
                    sx={{
                        marginRight: '8px',
                        bgcolor: 'secondary.light',
                        padding: '4px',
                        borderRadius: '4px',
                    }}
                >
                    <Activity size={20} />
                </Icon>
                <Typography variant="h6">Latest Updates</Typography>
            </Box>
            <Divider />
            <Box
                sx={{
                    overflowY: 'auto',
                    px: 2,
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

                {!isLoading && !isError && data && (
                    <>
                        {periods.map(({ key, label }) => {
                            const updates = data[key];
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
                                            py: 1.5,
                                            mb: 1,
                                            display: 'block',
                                            textTransform: 'uppercase',
                                            position: 'sticky',
                                            top: 0,
                                            bgcolor: 'white',
                                            zIndex: 9,
                                        }}
                                    >
                                        {label}
                                    </Typography>
                                    {displayedUpdates.map((update, updateIdx) => (
                                        <Box key={updateIdx} mb={2}>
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
        </Paper>
    );
}

export default CardLatestUpdates;
