import AvatarBrainlife from '@/components/AvatarBrainlife';
import { buildPipelineModalSearch } from '@/features/ProjectProcessingPipeline/hooks/usePipelineModalNavigation';
import { RuleWithApp } from '@/hooks/ruleQueries';
import { IApp } from '@/models/App.model';
import { ListItemButton, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function SummaryRecentUpdates({ rules }: { rules: RuleWithApp[] }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();

    const recentRules = useMemo(() => {
        return [...rules]
            .filter((rule) => !rule.removed)
            .sort((a, b) => {
                const aTime = a.update_date ? new Date(a.update_date).getTime() : 0;
                const bTime = b.update_date ? new Date(b.update_date).getTime() : 0;
                return bTime - aTime;
            })
            .slice(0, 5);
    }, [rules]);

    if (recentRules.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No recent automation updates.
            </Typography>
        );
    }

    return (
        <Stack spacing={0.5}>
            {recentRules.map((rule) => {
                const app = rule.app as IApp | undefined;
                const appName = app?.name || rule.name || 'Unknown app';
                return (
                    <ListItemButton
                        key={rule._id}
                        sx={{ px: 0.5, gap: 1.25, borderRadius: 1 }}
                        onClick={() => {
                            if (!projectId || !rule._id) return;
                            navigate(`/projects/${projectId}/processing/pipeline${buildPipelineModalSearch(rule._id)}`);
                        }}
                    >
                        <AvatarBrainlife
                            {...app}
                            avatarProps={{
                                sx: { width: 28, height: 28 },
                                variant: 'rounded',
                            }}
                        />
                        <Typography variant="body2" fontWeight="medium" noWrap sx={{ flex: 1 }}>
                            {appName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                            {rule.update_date ? new Date(rule.update_date).toLocaleString() : '—'}
                        </Typography>
                    </ListItemButton>
                );
            })}
        </Stack>
    );
}

export default SummaryRecentUpdates;
