import { NeedsActionItem } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryNeedsAction';
import { buildPipelineModalSearch } from '@/features/ProjectProcessingPipeline/hooks/usePipelineModalNavigation';
import { Box, Button, Chip, Divider, Stack, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';

function SummaryNeedsActionAmbiguous({
    item,
    onResolve,
}: {
    item: NeedsActionItem;
    onResolve: (ruleId: string, inputId: string) => void;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const ruleId = item.rule?._id ?? '';

    return (
        <Box
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 0.5,
                overflow: 'hidden',
            }}
        >
            <Box sx={{ px: 2.5, pt: 2.5, pb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip size="small" color="warning" label="Ambiguous input" sx={{ color: 'common.white' }} />
                <Typography variant="body1" fontWeight="bold">
                    {item.rule?.app?.name ?? 'Unknown app'}
                </Typography>
            </Box>

            <Box sx={{ px: 2.5, pt: 0, pb: 2.5 }}>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                    Input <b>{item.inputId}</b>: {item.affectedGroupCount} subject/session
                    {item.affectedGroupCount === 1 ? '' : 's'} affected
                </Typography>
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
                    onClick={() => {
                        if (!projectId || !ruleId) return;
                        navigate(`/projects/${projectId}/processing/pipeline${buildPipelineModalSearch(ruleId)}`);
                    }}
                >
                    Open in Pipeline
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    color="warning"
                    sx={{ color: 'common.white' }}
                    disableElevation
                    onClick={() => {
                        if (!item.inputId) return;
                        onResolve(ruleId, item.inputId);
                    }}
                >
                    Resolve
                </Button>
            </Stack>
        </Box>
    );
}

export default SummaryNeedsActionAmbiguous;
