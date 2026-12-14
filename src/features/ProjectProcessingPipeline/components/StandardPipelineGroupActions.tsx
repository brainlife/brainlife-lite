import { Button } from '@mui/material';
import { useSnackbar } from 'notistack';
import type { RuleWithApp } from '@/domains/rule/ruleQueries';
import { useStandardPipelinePause } from '@/domains/pipeline/useStandardPipelineMutations';

/** Pause or resume, in this project, the standard pipeline whose copies are rules; warehouse lets only project admins. */
function StandardPipelineGroupActions({ rules }: { rules: RuleWithApp[] }) {
    const pause = useStandardPipelinePause();
    const { enqueueSnackbar } = useSnackbar();
    const first = rules.find((rule) => rule._id);
    if (!first?._id) return null;
    const paused = !!first.managed?.paused_by;
    const action = paused ? 'resume' : 'pause';
    return (
        <Button
            size="small"
            disabled={pause.isPending}
            onClick={() =>
                pause.mutate(
                    { ruleId: first._id as string, action },
                    {
                        onError: (error) => {
                            const status = (error as { response?: { status?: number } }).response?.status;
                            enqueueSnackbar(
                                status === 403
                                    ? 'Only a project admin can pause or resume the standard pipeline'
                                    : 'Could not change the standard pipeline',
                                { variant: 'error' }
                            );
                        },
                    }
                )
            }
            sx={{ textTransform: 'none', minWidth: 0, py: 0 }}
        >
            {paused ? 'Resume' : 'Pause'}
        </Button>
    );
}

export default StandardPipelineGroupActions;
