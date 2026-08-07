import ResolveAmbiguousCases from '@/features/ProjectProcessingSummary/components/ResolveAmbiguousCases';
import SummaryNeedsActionAmbiguous from '@/features/ProjectProcessingSummary/components/SummaryNeedsActionAmbiguous';
import SummaryNeedsActionMissing from '@/features/ProjectProcessingSummary/components/SummaryNeedsActionMissing';
import { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { Box, Stack, Typography } from '@mui/material';
import { useState } from 'react';

function SummaryNeedsAction({ items }: { items: NeedsActionItem[] }) {
    const [resolveTarget, setResolveTarget] = useState<{ ruleId: string; inputId: string } | null>(null);

    if (items.length === 0 && !resolveTarget) {
        return (
            <Box id="needs-action">
                <Typography variant="body2" color="text.secondary">
                    Nothing needs your attention right now.
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            <Stack spacing={1.5}>
                {items.map((item) => {
                    const ruleId = item.rule?._id ?? '';

                    if (item.kind === 'ambiguous') {
                        return (
                            <SummaryNeedsActionAmbiguous
                                key={`ambiguous-${ruleId}-${item.inputId}`}
                                item={item}
                                onResolve={(resolvedRuleId, inputId) =>
                                    setResolveTarget({ ruleId: resolvedRuleId, inputId })
                                }
                            />
                        );
                    }

                    return (
                        <SummaryNeedsActionMissing
                            key={`waiting-${ruleId}-${(item.missingInputs ?? []).map((input) => input.inputId).join(',')}`}
                            item={item}
                        />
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
