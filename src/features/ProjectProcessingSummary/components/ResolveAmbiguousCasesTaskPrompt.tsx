import { ITask } from '@/models/Instance.model';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';

/** Processes side panel deep-link: ambiguous resolution is handled on Summary. */
function ResolveAmbiguousCasesTaskPrompt({ task, onClose }: { task: ITask; onClose: () => void }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();
    const ruleId = task?.config?._rule?.id;

    return (
        <Box sx={{ p: 1 }}>
            <Typography variant="body2" sx={{ mb: 2 }}>
                Ambiguous inputs are resolved on Summary by updating the automation&apos;s input filters (tags), not per
                subject/session row.
            </Typography>
            <Button
                variant="contained"
                disableElevation
                size="small"
                disabled={!ruleId}
                onClick={() => {
                    onClose();
                    if (!ruleId || !projectId) return;
                    navigate(`/projects/${projectId}/processing/summary?resolveRuleId=${ruleId}`);
                }}
                sx={{ mr: 1 }}
            >
                Resolve on Summary
            </Button>
            <Button size="small" onClick={onClose}>
                Close
            </Button>
        </Box>
    );
}

export default ResolveAmbiguousCasesTaskPrompt;
