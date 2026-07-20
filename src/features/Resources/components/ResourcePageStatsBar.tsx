import { IResource } from '@/models/Resource.model';
import { Box, Chip, ChipProps, Typography } from '@mui/material';
import { Calendar, CheckCircle2, Clock, Play, XCircle } from 'lucide-react';
import { ReactElement } from 'react';

function ResourcePageStatsBar({
    resource,
    runningJobCount,
}: {
    resource: IResource;
    runningJobCount: number | undefined;
}) {
    const chips: { label: string; key: string; icon: ReactElement; color?: string }[] = [];
    const registeredDate = resource.create_date ? new Date(resource.create_date).toLocaleDateString() : undefined;
    const updatedDate = resource.update_date ? new Date(resource.update_date).toLocaleDateString() : undefined;
    const maxTasks = resource.config?.maxtask;
    const isAwsBatch = resource.resource_type === 'aws_batch';

    if (registeredDate) {
        chips.push({ key: 'registered', label: `Registered: ${registeredDate}`, icon: <Calendar size={14} /> });
    }

    if (updatedDate) {
        chips.push({ key: 'updated', label: `Updated: ${updatedDate}`, icon: <Clock size={14} /> });
    }

    if (runningJobCount !== undefined) {
        const runningLabel = isAwsBatch
            ? `${runningJobCount} running`
            : `${runningJobCount}${maxTasks ? ` / ${maxTasks}` : ''} running`;
        chips.push({ key: 'running', label: runningLabel, icon: <Play size={14} /> });
    }

    if (resource.stats?.total?.finished !== undefined) {
        chips.push({
            key: 'finished',
            label: `${resource.stats.total.finished.toLocaleString()} finished`,
            icon: <CheckCircle2 color="green" size={14} />,
            color: 'success',
        });
    }

    if (resource.stats?.total?.failed !== undefined) {
        chips.push({
            key: 'failed',
            label: `${resource.stats.total.failed.toLocaleString()} failed`,
            icon: <XCircle color="red" size={14} />,
            color: 'error',
        });
    }

    if (chips.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No usage statistics available
            </Typography>
        );
    }

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {chips.map((chip) => (
                <Chip
                    key={chip.key}
                    size="small"
                    icon={chip.icon}
                    label={chip.label}
                    variant="outlined"
                    color={chip.color as ChipProps['color']}
                    sx={{ borderRadius: '14px', py: 0.5, px: 1, height: 'auto', color: chip.color }}
                />
            ))}
        </Box>
    );
}

export default ResourcePageStatsBar;
