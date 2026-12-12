import ResolveAmbiguousCases from '@/features/ProjectProcessingSummary/components/ResolveAmbiguousCases';
import { buildDataPath } from '@/features/ProjectData/contexts/ProjectDataNavigationContext.helpers';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import {
    describeItem,
    sortNeedsActionItems,
} from '@/features/ProjectProcessingSummary/components/SummaryNeedsAction.helpers';
import type { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { datatypeQueries } from '@/domains/datatype/datatypeQueries';
import { Box, Button, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

const LIST_MAX_HEIGHT = 260;

function SummaryNeedsAction({ items, activeRuleCount }: { items: NeedsActionItem[]; activeRuleCount: number }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { goToPipeline } = useProjectProcessingNavigation();
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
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

    const sortedItems = sortNeedsActionItems(items);

    // Stay mounted while the Resolve dialog is open, so a refetch that empties the list does not close it mid-edit.
    if (items.length === 0 && !resolveTarget) {
        return (
            <Typography variant="data" color="text.secondary">
                {activeRuleCount === 0
                    ? 'No active automations.'
                    : 'Nothing needs attention. Every active automation has the data it needs.'}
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
                    const isAmbiguous = item.kind === 'ambiguous';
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
                                    {describeItem(item, datatypeMap)}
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
                            <Button
                                size="small"
                                variant="contained"
                                color="warning"
                                sx={{ textTransform: 'none', flexShrink: 0 }}
                                onClick={() =>
                                    isAmbiguous
                                        ? item.inputId && setResolveTarget({ ruleId, inputId: item.inputId })
                                        : handleOpenInData(item)
                                }
                            >
                                {isAmbiguous ? 'Resolve' : 'Open in Data'}
                            </Button>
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
