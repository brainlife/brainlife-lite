import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import RecentJobListItem from '@/components/RecentJobListItem';
import { taskQueries } from '@/domains/task/taskQueries';
import { userQueries } from '@/domains/user/userQueries';
import { Box, Button, Divider, List, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';

const INITIAL_VISIBLE = 15;
const SEE_MORE_INCREMENT = 10;

function nextVisibleCount(currentVisible: number, total: number): number {
    return Math.min(currentVisible + SEE_MORE_INCREMENT, total);
}

function AppRecentJobsTable({ github }: { github: string | undefined }) {
    const { data: tasks, isLoading } = useQuery(taskQueries.recentByService(github));
    const userIds = useMemo(
        () =>
            [
                ...new Set(
                    (tasks ?? []).map((task) => task.user_id).filter((userId): userId is string => Boolean(userId))
                ),
            ].sort(),
        [tasks]
    );
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(userIds, false));
    const usersById = useMemo(() => {
        const usersById = new Map<string, IAvatarProfileUser>();

        for (const profile of usersData?.profiles ?? []) {
            const user = {
                fullname: profile.fullname,
                username: profile.username,
                email: profile.email,
                avatar: profile.avatar,
                bio: profile.profile?.public?.bio,
                institution: profile.profile?.public?.institution,
            };
            if (profile.sub != null) usersById.set(String(profile.sub), user);
            if (profile._id) usersById.set(profile._id, user);
        }

        return usersById;
    }, [usersData?.profiles]);
    const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

    useEffect(() => {
        setVisibleCount(INITIAL_VISIBLE);
    }, [github]);

    if (isLoading) {
        return <Skeleton variant="rectangular" height={200} />;
    }

    if (!tasks || tasks.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No recent jobs
            </Typography>
        );
    }

    const visibleTasks = tasks.slice(0, visibleCount);
    const hasMore = visibleCount < tasks.length;

    return (
        <Box>
            <List disablePadding>
                {visibleTasks.map((task, index) => {
                    const configProject = task.config?.project;
                    const userId = task.user_id;
                    const user = userId ? usersById.get(userId) : undefined;

                    return (
                        <Box key={task._id}>
                            {index > 0 && <Divider />}
                            <RecentJobListItem
                                status={task.status}
                                statusMsg={task.status_msg}
                                user={user}
                                isLoadingUser={Boolean(userId) && isLoadingUsers}
                                isUserError={Boolean(userId) && (isUsersError || (!isLoadingUsers && !user))}
                                submittedAt={task.request_date || task.create_date}
                                project={
                                    configProject?._id && configProject.name
                                        ? { id: configProject._id, name: configProject.name }
                                        : null
                                }
                            />
                        </Box>
                    );
                })}
            </List>
            {hasMore && (
                <Button
                    size="small"
                    onClick={() => setVisibleCount((count) => nextVisibleCount(count, tasks.length))}
                    sx={{ mt: 0.5, px: 0 }}
                >
                    Show more
                </Button>
            )}
        </Box>
    );
}

export default AppRecentJobsTable;
