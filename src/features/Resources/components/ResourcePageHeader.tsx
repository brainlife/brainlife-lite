import ExpandableText from '@/components/ExpandableText';
import { IResource } from '@/models/Resource.model';
import { Box, Chip, Typography } from '@mui/material';
import { CloudIcon, Lock } from 'lucide-react';
import { isPrivateResource } from '../ResourcesPage.helpers';

function ResourcePageHeader({ resource }: { resource: IResource }) {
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

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mr: { xs: 2, md: 3 },
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: 2,
                    flexShrink: 0,
                }}
            >
                {resource.avatar ? (
                    <Box
                        component="img"
                        src={resource.avatar}
                        alt={resource.name}
                        sx={{
                            width: { xs: 96, sm: 112, md: 120 },
                            height: { xs: 96, sm: 112, md: 120 },
                            objectFit: 'cover',
                        }}
                    />
                ) : (
                    <Box
                        sx={{
                            width: { xs: 96, sm: 112, md: 120 },
                            height: { xs: 96, sm: 112, md: 120 },
                            bgcolor: 'secondary.light',
                            color: 'primary.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <CloudIcon size={48} strokeWidth={1.75} />
                    </Box>
                )}
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
                <Box>
                    <Typography
                        variant="h5"
                        color="primary"
                        gutterBottom
                        fontWeight="bold"
                        sx={{ color: 'section.resources', display: 'block' }}
                    >
                        {resource.name}
                    </Typography>
                    <Box sx={{ display: 'block', my: 1 }}>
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
                        {isAwsBatch && (
                            <Chip size="small" label="AWS Batch" color="warning" sx={{ borderRadius: '4px' }} />
                        )}
                    </Box>
                </Box>

                {subtitle && (
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        {subtitle}
                    </Typography>
                )}

                <ExpandableText variant="body2" color="text.secondary">
                    {resource.config?.desc}
                </ExpandableText>
            </Box>
        </Box>
    );
}

export default ResourcePageHeader;
