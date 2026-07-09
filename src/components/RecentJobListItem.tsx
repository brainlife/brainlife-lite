import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import TaskStatusIcon from '@/components/TaskStatusIcon';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, Link, ListItem, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

type RecentJobListItemProject = {
    id: string;
    name: string;
};

function formatSubmittedDate(dateStr: string | undefined) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleString();
}

function formatStatusLabel(status: ETaskStatus | undefined) {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ');
}

function RecentJobListItem({
    status,
    statusMsg,
    userId,
    submittedAt,
    project,
    service,
}: {
    status?: ETaskStatus;
    statusMsg?: string;
    userId?: string;
    submittedAt?: string;
    project?: RecentJobListItemProject | null;
    service?: string;
}) {
    return (
        <ListItem disableGutters sx={{ display: 'block', py: 1.5 }}>
            <Stack spacing={0.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TaskStatusIcon
                        status={status}
                        iconContainerBoxProps={{
                            sx: { display: 'inline-flex', flexShrink: 0 },
                        }}
                    />
                    <Typography variant="body2" sx={{ textTransform: 'capitalize', fontWeight: 500 }}>
                        {formatStatusLabel(status)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>
                        Started at: {formatSubmittedDate(submittedAt)}
                    </Typography>
                </Box>

                {service && (
                    <Typography variant="body2" color="text.secondary">
                        Service: {service}
                    </Typography>
                )}

                <Typography variant="body2" color="text.secondary">
                    Project:{' '}
                    {project ? (
                        <Link component={RouterLink} to={`/projects/${project.id}/overview`} variant="body2">
                            {project.name}
                        </Link>
                    ) : (
                        '—'
                    )}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Typography variant="body2" color="text.secondary">
                        User:
                    </Typography>
                    {userId ? (
                        <AvatarProfileProjectUser userId={userId} displayName="default" variant="dense" />
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            —
                        </Typography>
                    )}
                </Box>

                <Box sx={{ pt: 0.5 }}>
                    <Typography
                        variant="caption"
                        color={statusMsg ? 'text.secondary' : 'text.disabled'}
                        title={statusMsg || undefined}
                        className="line-clamp-2"
                        sx={{
                            fontFamily: 'monospace',
                            bgcolor: 'grey.100',
                            borderRadius: 1,
                            px: 1,
                            py: 0.5,
                        }}
                    >
                        {statusMsg || 'No status message'}
                    </Typography>
                </Box>
            </Stack>
        </ListItem>
    );
}

export default RecentJobListItem;
