import { useAuth } from '@/contexts/AuthContext';
import { resourceQueries } from '@/hooks/resourceQueries';
import { IApp } from '@/models/App.model';
import { IResource } from '@/models/Resource.model';
import { Alert, Box, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Hourglass, ThumbsUp } from 'lucide-react';
import { ReactNode } from 'react';

function getSharedResources(resources: IResource[]) {
    return resources.filter((resource) => resource.gids?.includes(1) || (resource.gids?.length ?? 0) > 1);
}

function getResourceLoad(resource: IResource) {
    const maxtask = Number(resource.detail?.maxtask ?? resource.config?.maxtask ?? 0);
    const running = resource.detail?.running ?? 0;
    return { maxtask, running };
}

function ResourceStatusBar({
    resource,
    preferredResourceId,
}: {
    resource: IResource;
    preferredResourceId: string | undefined;
}) {
    const { maxtask, running } = getResourceLoad(resource);
    const isBusy = maxtask > 0 && running >= maxtask;
    const isPreferred = preferredResourceId === resource._id;
    const score = resource.score ?? 0;

    let content: { bgcolor: string; color: string; icon?: ReactNode; label?: string; title?: string };

    if (resource.status !== 'ok') {
        content = {
            bgcolor: 'error.main',
            color: 'error.contrastText',
            icon: <AlertCircle size={14} />,
            label: resource.status,
            title: resource.status_msg,
        };
    } else if (isBusy) {
        content = {
            bgcolor: 'warning.main',
            color: 'warning.contrastText',
            icon: <Hourglass size={14} />,
            label: 'Busy',
            title: 'This resource is currently at capacity.',
        };
    } else if (isPreferred) {
        content = {
            bgcolor: 'success.main',
            color: 'success.contrastText',
            icon: <ThumbsUp size={14} />,
            label: 'BEST',
            title: 'This resource will be used to execute this App.',
        };
    } else if (score === 0) {
        content = {
            bgcolor: 'grey.700',
            color: 'common.white',
            title: 'This resource has a score of 0 and will not be used.',
        };
    } else {
        content = {
            bgcolor: 'grey.200',
            color: 'text.secondary',
            title: 'This resource is available as an alternative.',
        };
    }

    return (
        <Box
            title={content.title}
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.5,
                bgcolor: content.bgcolor,
                color: content.color,
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                fontSize: '12px',
            }}
        >
            {content.icon}
            {content.label && (
                <Typography component="span" variant="caption" sx={{ fontWeight: 700, color: 'inherit' }}>
                    {content.label}
                </Typography>
            )}
            <Typography component="span" variant="caption" sx={{ ml: 'auto', color: 'inherit' }}>
                Score {score}
            </Typography>
        </Box>
    );
}

function ComputingResourceCard({
    resource,
    preferredResourceId,
}: {
    resource: IResource;
    preferredResourceId: string | undefined;
}) {
    const { maxtask, running } = getResourceLoad(resource);
    const loadLabel = maxtask > 0 ? `${running} / ${maxtask} running` : `${running} running`;

    return (
        <Box
            sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                overflow: 'hidden',
            }}
        >
            <ResourceStatusBar resource={resource} preferredResourceId={preferredResourceId} />
            <Box
                sx={{
                    px: 1.5,
                    py: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                }}
            >
                <Typography variant="body2" fontWeight={600} sx={{ minWidth: 0 }}>
                    {resource.name}
                </Typography>
                <Chip size="small" variant="outlined" label={loadLabel} sx={{ fontSize: '11px' }} />
            </Box>
        </Box>
    );
}

function AppComputingResources({ app }: { app: IApp }) {
    const { auth } = useAuth();
    const { data, isLoading, isError } = useQuery(resourceQueries.bestForService(app.github, auth.payload.gids));

    if (!app.github) {
        return (
            <Typography variant="body2" color="text.secondary">
                No GitHub service configured for this app.
            </Typography>
        );
    }

    if (isLoading) {
        return (
            <Stack spacing={1.5}>
                <Skeleton variant="rectangular" height={48} sx={{ borderRadius: 1 }} />
                <Skeleton variant="rectangular" height={72} sx={{ borderRadius: 1 }} />
            </Stack>
        );
    }

    if (isError) {
        return (
            <Alert severity="error" variant="outlined">
                Could not load computing resources. Please try again.
            </Alert>
        );
    }

    const considered = data?.considered ?? [];
    const preferredResource = data?.resource;
    const sharedResources = getSharedResources(considered);

    return (
        <Stack spacing={1.5}>
            {considered.length === 0 && (
                <Alert severity="info" variant="outlined">
                    This App is not registered to run on any resource that you have access to.
                </Alert>
            )}

            {considered.length > 0 && !preferredResource && (
                <Alert severity="info" variant="outlined">
                    This App can not run on any resources that you have access to at the moment.
                </Alert>
            )}

            {considered.length > 0 && preferredResource && sharedResources.length === 0 && (
                <Alert severity="info" variant="outlined">
                    This App is only enabled on your private resource(s). Other users may not be able to run this App.
                </Alert>
            )}

            {considered.length > 0 && sharedResources.length > 0 && (
                <Typography variant="body2" color="text.secondary">
                    This App can run on the following resources.
                </Typography>
            )}

            {considered.map((resource) => (
                <ComputingResourceCard
                    key={resource._id}
                    resource={resource}
                    preferredResourceId={preferredResource?._id}
                />
            ))}
        </Stack>
    );
}

export default AppComputingResources;
