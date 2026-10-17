import EntityHeader from '@/components/Layout/EntityHeader';
import { IResource } from '@/models/Resource.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { Calendar, CheckCircle2, Clock, CloudIcon, Lock, Play, XCircle } from 'lucide-react';
import { isPrivateResource } from '../ResourcesPage.helpers';

function ResourcePageHeader({
    resource,
    runningJobCount,
}: {
    resource: IResource;
    runningJobCount: number | undefined;
}) {
    const isPrivate = isPrivateResource(resource);
    const isAwsBatch = resource.resource_type === 'aws_batch';
    const loginHost =
        !isAwsBatch && resource.config?.username && resource.config?.hostname
            ? `${resource.config.username}@${resource.config.hostname}`
            : undefined;
    const awsSubtitle =
        isAwsBatch && resource.aws_config
            ? [resource.aws_config.region, resource.aws_config.batch_queue].filter(Boolean).join(' · ')
            : undefined;
    const subtitle = awsSubtitle ?? loginHost;
    const registeredDate = resource.create_date ? new Date(resource.create_date).toLocaleDateString() : undefined;
    const updatedDate = resource.update_date ? new Date(resource.update_date).toLocaleDateString() : undefined;
    const maxTasks = resource.config?.maxtask;
    const runningLabel =
        runningJobCount === undefined
            ? undefined
            : isAwsBatch
              ? `${runningJobCount} running`
              : `${runningJobCount}${maxTasks ? ` / ${maxTasks}` : ''} running`;
    const finishedCount = resource.stats?.total?.finished;
    const failedCount = resource.stats?.total?.failed;
    const showStatusChips = !resource.active || isPrivate;
    const showMetaChips =
        !!registeredDate || !!updatedDate || !!runningLabel || finishedCount !== undefined || failedCount !== undefined;

    return (
        <EntityHeader
            title={resource.name || 'Untitled resource'}
            titlePrefix={
                isAwsBatch ? (
                    <Chip size="small" label="AWS Batch" color="warning" sx={{ borderRadius: '4px' }} />
                ) : undefined
            }
            description={resource.config?.desc}
            avatar={
                resource.avatar ? (
                    <Box
                        component="img"
                        src={resource.avatar}
                        alt={resource.name}
                        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                ) : (
                    <Box
                        sx={[
                            {
                                width: '100%',
                                height: '100%',
                                bgcolor: 'secondary.main',
                                color: 'secondary.contrastText',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            },
                            (theme) => theme.applyStyles('dark', { color: 'secondary.contrastText' }),
                        ]}
                    >
                        <CloudIcon size={40} strokeWidth={1.75} />
                    </Box>
                )
            }
        >
            {showStatusChips && (
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {!resource.active && (
                        <Chip size="small" label="Inactive" color="default" sx={{ borderRadius: '4px' }} />
                    )}
                    {isPrivate && (
                        <Chip
                            size="small"
                            label="Private"
                            icon={<Lock size={14} />}
                            variant="filled"
                            sx={{ borderRadius: '4px' }}
                        />
                    )}
                </Stack>
            )}
            {subtitle && (
                <Typography variant="body2" color="text.secondary">
                    {subtitle}
                </Typography>
            )}
            {showMetaChips && (
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {registeredDate && (
                        <Chip
                            size="medium"
                            icon={<Calendar size={14} />}
                            label={`Registered: ${registeredDate}`}
                            variant="outlined"
                        />
                    )}
                    {updatedDate && (
                        <Chip
                            size="medium"
                            icon={<Clock size={14} />}
                            label={`Updated: ${updatedDate}`}
                            variant="outlined"
                        />
                    )}
                    {runningLabel && (
                        <Chip size="medium" icon={<Play size={14} />} label={runningLabel} variant="outlined" />
                    )}
                    {finishedCount !== undefined && (
                        <Chip
                            size="medium"
                            icon={<CheckCircle2 size={14} />}
                            label={`${finishedCount.toLocaleString()} finished`}
                            variant="outlined"
                            color="success"
                        />
                    )}
                    {failedCount !== undefined && (
                        <Chip
                            size="medium"
                            icon={<XCircle size={14} />}
                            label={`${failedCount.toLocaleString()} failed`}
                            variant="outlined"
                            color="error"
                        />
                    )}
                </Stack>
            )}
        </EntityHeader>
    );
}

export default ResourcePageHeader;
