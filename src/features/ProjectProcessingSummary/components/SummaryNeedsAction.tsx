import Datatype from '@/components/Datatype';
import ResolveAmbiguousCases from '@/features/ProjectProcessingSummary/components/ResolveAmbiguousCases';
import { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { getId } from '@/utils/common';
import { Box, Button, Chip, Divider, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function SummaryNeedsAction({ items }: { items: NeedsActionItem[] }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const { data: datatypeMap } = useQuery(datatypeQueries.datatypeMap());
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
                    const key =
                        item.kind === 'ambiguous'
                            ? `ambiguous-${ruleId}-${item.inputId}`
                            : `waiting-${ruleId}-${(item.missingInputs ?? []).map((input) => input.inputId).join(',')}`;

                    return (
                        <Box
                            key={key}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 0.5,
                                overflow: 'hidden',
                            }}
                        >
                            <Box sx={{ px: 2.5, pt: 2.5, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                    size="small"
                                    color="warning"
                                    label={item.kind === 'ambiguous' ? 'Ambiguous input' : 'Missing data'}
                                    sx={{ color: 'common.white' }}
                                />
                                <Typography variant="body1" fontWeight="bold">
                                    {item.rule?.app?.name ?? 'Unknown app'}
                                </Typography>
                            </Box>

                            <Box sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                                {item.kind === 'ambiguous' ? (
                                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                                        Input <b>{item.inputId}</b>: {item.affectedGroupCount} subject/session
                                        {item.affectedGroupCount === 1 ? '' : 's'} affected
                                    </Typography>
                                ) : (
                                    <Stack>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                                            {item.affectedGroupCount} subject/session
                                            {item.affectedGroupCount === 1 ? '' : 's'} are missing{' '}
                                            {(item.missingInputs?.length ?? 0) === 1
                                                ? 'the input'
                                                : 'the following inputs'}
                                            :
                                        </Typography>
                                        <Stack spacing={1}>
                                            {(item.missingInputs ?? []).map((input) => {
                                                const datatype = datatypeMap?.get(
                                                    getId(input.datatype) || ''
                                                )?.datatype;
                                                return (
                                                    <Box key={input.inputId}>
                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                            sx={{ lineHeight: 0.5 }}
                                                        >
                                                            {input.inputId}
                                                        </Typography>
                                                        <Datatype
                                                            key={input.inputId}
                                                            name={datatype?.name || input.inputId}
                                                            useShortName
                                                            size="md"
                                                            displayMode="single-line-all"
                                                            supportsGroupAnalysis={!!datatype?.groupAnalysis}
                                                            supportsValidation={!!datatype?.validator}
                                                            datatypeTags={input.datatypeTags}
                                                            annotations={[]}
                                                        />
                                                    </Box>
                                                );
                                            })}
                                        </Stack>
                                    </Stack>
                                )}
                            </Box>

                            <Divider />

                            <Stack
                                direction="row"
                                spacing={1}
                                justifyContent="flex-end"
                                flexWrap="wrap"
                                useFlexGap
                                sx={{
                                    px: 2.5,
                                    py: 1.5,
                                    gap: 1,
                                    bgcolor: 'grey.50',
                                }}
                            >
                                <Button
                                    size="small"
                                    color="inherit"
                                    sx={{ color: 'text.secondary' }}
                                    onClick={() =>
                                        navigate(
                                            `/projects/${projectId}/processing/pipeline?type=automation&nodeId=&ruleId=${ruleId}`
                                        )
                                    }
                                >
                                    Open in Pipeline
                                </Button>
                                {item.kind === 'ambiguous' ? (
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="warning"
                                        sx={{ color: 'common.white' }}
                                        disableElevation
                                        onClick={() => {
                                            if (!item.inputId) return;
                                            setResolveTarget({
                                                ruleId,
                                                inputId: item.inputId,
                                            });
                                        }}
                                    >
                                        Resolve
                                    </Button>
                                ) : (
                                    <Button
                                        size="small"
                                        variant="contained"
                                        color="warning"
                                        sx={{ color: 'common.white' }}
                                        disableElevation
                                        onClick={() => {
                                            const params = new URLSearchParams();
                                            if (item.affectedGroupCount === 1 && item.affectedGroupIds?.[0]) {
                                                const [subject, session] = item.affectedGroupIds[0].split('/');
                                                if (subject) params.set('subject', subject);
                                                if (session) params.set('session', session);
                                            }
                                            const query = params.toString();
                                            navigate(`/projects/${projectId}/data${query ? `?${query}` : ''}`);
                                        }}
                                    >
                                        Open in Data
                                    </Button>
                                )}
                            </Stack>
                        </Box>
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
