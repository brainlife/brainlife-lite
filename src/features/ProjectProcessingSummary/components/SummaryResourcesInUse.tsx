import { buildProcessesPath } from '@/features/ProjectProcessing/hooks/useProjectProcessingNavigation';
import { ResourceInUseGroup } from '@/features/ProjectProcessingSummary/hooks/useProcessingSummaryResources';
import { getMuiPaletteColorForTaskStatus } from '@/hooks/useTaskStatusColor';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { Cloud } from 'lucide-react';
import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

function ResourceStatusLinks({ group }: { group: ResourceInUseGroup }) {
    const { projectId } = useParams<{ projectId: string }>();
    const navigate = useNavigate();

    const statusCounts = useMemo(() => {
        const counts = new Map<ETaskStatus, number>();
        for (const task of group.tasks) {
            if (!task.status) continue;
            const status = task.status === ETaskStatus.RUNNING_SYNC ? ETaskStatus.RUNNING : task.status;
            counts.set(status, (counts.get(status) ?? 0) + 1);
        }
        return [...counts.entries()].sort((a, b) => b[1] - a[1]);
    }, [group.tasks]);

    if (statusCounts.length === 0) {
        return (
            <Typography variant="caption" color="text.secondary">
                No recent or running tasks
            </Typography>
        );
    }

    return (
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
            {statusCounts.map(([status, count]) => (
                <Chip
                    key={status}
                    size="small"
                    color={getMuiPaletteColorForTaskStatus(status)}
                    clickable
                    variant="outlined"
                    label={`${status}: ${count}`}
                    sx={{ textTransform: 'capitalize' }}
                    onClick={() => {
                        if (!projectId) return;
                        navigate(
                            buildProcessesPath(projectId, {
                                resource: group.resourceName,
                                status,
                            })
                        );
                    }}
                />
            ))}
        </Stack>
    );
}

function SummaryResourcesInUse({ resourcesInUse }: { resourcesInUse: ResourceInUseGroup[] }) {
    if (resourcesInUse.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No resources have been used in this project yet.
            </Typography>
        );
    }

    return (
        <Stack spacing={1.5}>
            {resourcesInUse.map((group) => {
                return (
                    <Box
                        key={group.resourceId}
                        sx={{
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                        }}
                    >
                        <Stack
                            direction="row"
                            alignItems="center"
                            spacing={1}
                            sx={{
                                px: 1.5,
                                py: 1.25,
                                borderBottom: '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'flex',
                                    color: 'section.resources',
                                    flexShrink: 0,
                                }}
                            >
                                <Cloud size={16} />
                            </Box>
                            <Typography
                                variant="body2"
                                fontWeight="medium"
                                color="section.resources"
                                sx={{ flexGrow: 1, minWidth: 0 }}
                                noWrap
                            >
                                {group.resourceName}
                            </Typography>
                        </Stack>
                        <Box sx={{ px: 1.5, py: 1.25 }}>
                            <ResourceStatusLinks group={group} />
                        </Box>
                    </Box>
                );
            })}
        </Stack>
    );
}

export default SummaryResourcesInUse;
