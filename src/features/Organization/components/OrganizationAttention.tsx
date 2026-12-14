import { Box, Button, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import PageSection from '@/components/Layout/PageSection';
import type { AttentionItem } from './OrganizationOverview.helpers';

const ROW_LIMIT = 6;

/** Labs or projects with failed jobs, flagged sessions, or visit types on an older protocol version. */
function OrganizationAttention({ items, kind }: { items: AttentionItem[]; kind: 'lab' | 'center' }) {
    const hidden = items.length - ROW_LIMIT;
    return (
        <PageSection title="Needs your attention">
            <Typography variant="caption" color="text.secondary">
                Failed jobs, sessions flagged by a protocol check, and visit types on an older protocol version
            </Typography>
            {items.length === 0 ? (
                <Typography variant="data" color="text.secondary" sx={{ pt: 1 }}>
                    {kind === 'center'
                        ? 'All labs are on track: no failed jobs, no flagged sessions, every visit type on its current protocol.'
                        : 'All projects are on track: no failed jobs, no flagged sessions, every visit type on its current protocol.'}
                </Typography>
            ) : (
                <Stack divider={<Box sx={{ borderTop: 1, borderColor: 'divider' }} />} sx={{ pt: 0.5 }}>
                    {items.slice(0, ROW_LIMIT).map((item) => (
                        <Stack key={item.key} direction="row" spacing={1.5} alignItems="center" sx={{ py: 0.75 }}>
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
                                component={RouterLink}
                                to={item.to}
                                sx={{ textTransform: 'none', flexShrink: 0 }}
                            >
                                Open
                            </Button>
                        </Stack>
                    ))}
                    {hidden > 0 ? (
                        <Typography variant="caption" color="text.secondary" sx={{ pt: 0.75 }}>
                            {hidden} more below, in the table
                        </Typography>
                    ) : null}
                </Stack>
            )}
        </PageSection>
    );
}

export default OrganizationAttention;
