import AvatarProfile, { IAvatarProfileUser } from '@/domains/user/AvatarProfile';
import TaskStatusIcon from '@/domains/taskRun/TaskStatusIcon';
import { ETaskStatus } from '@/domains/task/Task.model';
import { Box, Link, ListItem, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { lineClampSx } from '@/ui/sx.helpers';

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
    user,
    isLoadingUser = false,
    isUserError = false,
    submittedAt,
    project,
    service,
}: {
    status?: ETaskStatus;
    statusMsg?: string;
    user?: IAvatarProfileUser;
    isLoadingUser?: boolean;
    isUserError?: boolean;
    submittedAt?: string;
    project?: RecentJobListItemProject | null;
    service?: string;
}) {
    return (
        <ListItem disableGutters sx={{ display: 'block', py: 0.75 }}>
            <Stack>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <TaskStatusIcon
                        status={status}
                        iconSize={14}
                        iconContainerBoxProps={{
                            sx: { display: 'inline-flex', flexShrink: 0 },
                        }}
                    />
                    <Typography variant="caption" sx={{ textTransform: 'capitalize' }}>
                        {formatStatusLabel(status)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ ml: 'auto', whiteSpace: 'nowrap' }}>
                        Started: {formatSubmittedDate(submittedAt)}
                    </Typography>
                </Box>

                {service && (
                    <Typography variant="caption" color="text.secondary">
                        {service}
                    </Typography>
                )}

                <Box
                    sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        columnGap: 2,
                        rowGap: 0.25,
                        mb: 0.5,
                    }}
                >
                    <Typography variant="caption" color="text.secondary">
                        Project:{' '}
                        {project ? (
                            <Link component={RouterLink} to={`/projects/${project.id}`} variant="caption">
                                {project.name}
                            </Link>
                        ) : (
                            '—'
                        )}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
                        {user || isLoadingUser || isUserError ? (
                            <AvatarProfile
                                user={user}
                                displayName="default"
                                variant="dense"
                                isLoading={isLoadingUser}
                                isError={isUserError}
                            />
                        ) : (
                            <Typography variant="caption" color="text.secondary">
                                —
                            </Typography>
                        )}
                    </Box>
                </Box>

                <Typography
                    variant="caption"
                    color={statusMsg ? 'text.secondary' : 'text.disabled'}
                    title={statusMsg || undefined}
                    sx={{
                        fontFamily: 'monospace',
                        bgcolor: 'surfaceMuted',
                        borderRadius: 1,
                        p: 0.5,
                        my: 0.5,
                        fontSize: '0.65rem',
                        ...lineClampSx(3),
                    }}
                >
                    {statusMsg || 'No status message'}
                </Typography>
            </Stack>
        </ListItem>
    );
}

export default RecentJobListItem;
