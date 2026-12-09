import ResolveAmbiguousCases from '@/features/ProjectProcessingSummary/components/ResolveAmbiguousCases';
import { buildDataPath } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import type { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const KIND_ORDER: Record<NeedsActionItem['kind'], number> = { ambiguous: 0, waiting: 1 };
const LIST_MAX_HEIGHT = 260;

function describeItem(item: NeedsActionItem) {
    const count = item.affectedGroupCount ?? 0;
    const affected = `${count} subject/session${count === 1 ? '' : 's'}`;
    if (item.kind === 'ambiguous') return `Ambiguous input ${item.inputId} · ${affected}`;
    const missing = (item.missingInputs ?? []).map((input) => input.inputId).join(', ');
    return `Missing ${missing} · ${affected}`;
}

function SummaryNeedsAction({ items }: { items: NeedsActionItem[] }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { goToPipeline } = useProjectProcessingNavigation();
    const [resolveTarget, setResolveTarget] = useState<{ ruleId: string; inputId: string } | null>(null);

    const handleOpenInData = (item: NeedsActionItem) => {
        if (!projectId) return;
        const filters: { subject?: string; session?: string } = {};
        if (item.affectedGroupCount === 1 && item.affectedGroupIds?.[0]) {
            const [subject, session] = item.affectedGroupIds[0].split('/');
            if (subject) filters.subject = subject;
            if (session) filters.session = session;
        }
        navigate(buildDataPath(projectId, filters));
    };

    const sortedItems = [...items].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);

    if (items.length === 0) {
        return (
            <Typography variant="data" color="text.secondary">
                {'Nothing needs attention. Every active automation has the data it needs.'}
            </Typography>
        );
    }

    return (
        <Box>
            <Stack
                divider={<Box sx={{ borderTop: 1, borderColor: 'divider' }} />}
                className="sleek-scrollbar"
                sx={{ maxHeight: LIST_MAX_HEIGHT, overflowY: 'auto', pr: 0.5 }}
            >
                {sortedItems.map((item) => {
                    const ruleId = item.rule?._id ?? '';
                    const inputIds = (item.missingInputs ?? []).map((input) => input.inputId).join(',');
                    return (
                        <Stack
                            key={`${item.kind}-${ruleId}-${item.inputId ?? inputIds}`}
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
                                    bgcolor: 'warning.main',
                                }}
                            />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <Typography variant="body2" noWrap>
                                    {item.rule?.app?.name ?? 'Unknown app'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary" noWrap component="div">
                                    {describeItem(item)}
                                </Typography>
                            </Box>
                            <Button
                                size="small"
                                color="inherit"
                                sx={{ color: 'text.secondary', textTransform: 'none', flexShrink: 0 }}
                                onClick={() => ruleId && goToPipeline({ ruleId, view: 'summary' })}
                            >
                                Pipeline
                            </Button>
                            {item.kind === 'ambiguous' ? (
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="warning"
                                    sx={{ textTransform: 'none', flexShrink: 0 }}
                                    onClick={() => item.inputId && setResolveTarget({ ruleId, inputId: item.inputId })}
                                >
                                    Resolve
                                </Button>
                            ) : (
                                <Button
                                    size="small"
                                    variant="contained"
                                    color="warning"
                                    sx={{ textTransform: 'none', flexShrink: 0 }}
                                    onClick={() => handleOpenInData(item)}
                                >
                                    Open in Data
                                </Button>
                            )}
                        </Stack>
                    );
                })}
            </Stack>

            <ResolveAmbiguousCases
                open={!!resolveTarget}
                ruleId={resolveTarget?.ruleId ?? ''}
                inputId={resolveTarget?.inputId ?? ''}
                onClose={() => setResolveTarget(null)}
            />
        </Box>
    );
}

export default SummaryNeedsAction;
