import AvatarBrainlife from '@/components/Avatar/AvatarBrainlife';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import { RuleWithApp } from '@/hooks/ruleQueries';
import { IApp } from '@/models/App.model';
import { ListItemButton, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';

function SummaryRecentUpdates({ rules }: { rules: RuleWithApp[] }) {
    const { goToPipeline } = useProjectProcessingNavigation();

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
        <Stack spacing={1}>
            {recentRules.map((rule) => {
                const app = rule.app as IApp | undefined;
                const appName = app?.name || rule.name || 'Unknown app';
                return (
                    <ListItemButton
                        key={rule._id}
                        sx={{
                            px: 1,
                            py: 0.75,
                            gap: 1.25,
                            borderRadius: 1,
                            bgcolor: 'surfaceMuted',
                            '&:hover': { bgcolor: 'surfaceMutedHover' },
                        }}
                        onClick={() => {
                            if (!rule._id) return;
                            goToPipeline({ ruleId: rule._id, view: 'summary' });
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
