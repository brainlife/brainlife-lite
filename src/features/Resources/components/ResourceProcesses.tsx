import { IAvatarProfileUser } from '@/components/Avatar/AvatarProfile';
import PageSection from '@/components/Layout/PageSection';
import RecentJobListItem from '@/components/RecentJobListItem';
import { IProjectLite, projectQueries } from '@/domains/project/projectQueries';
import { resourceQueries } from '@/domains/resource/resourceQueries';
import { userQueries } from '@/domains/user/userQueries';
import { ETaskStatus } from '@/domains/instance/Instance.model';
import { Box, Divider, List, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

type ResourceTask = {
    _id?: string;
    _group_id?: number;
    service?: string;
    status?: ETaskStatus;
    status_msg?: string;
    user_id?: string;
    request_date?: string;
    create_date?: string;
};

function getRecentJobProject(task: ResourceTask, projectByGroupId: Map<number, IProjectLite>) {
    const project = task._group_id ? projectByGroupId.get(task._group_id) : undefined;
    if (project?._id && project.name && project.access !== 'private') {
        return { id: project._id, name: project.name };
    }
    return null;
}

function ResourceJobList({
    tasks,
    projectByGroupId,
    usersById,
    isLoadingUsers,
    isUsersError,
}: {
    tasks: ResourceTask[];
    projectByGroupId: Map<number, IProjectLite>;
    usersById: Map<string, IAvatarProfileUser>;
    isLoadingUsers: boolean;
    isUsersError: boolean;
}) {
    if (tasks.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No jobs
            </Typography>
        );
    }

    return (
        <List disablePadding>
            {tasks.map((task, index) => {
                const userId = task.user_id;
                const user = userId ? usersById.get(userId) : undefined;

                return (
                    <Box key={task._id ?? index}>
                        {index > 0 && <Divider />}
                        <RecentJobListItem
                            status={task.status}
                            statusMsg={task.status_msg}
                            user={user}
                            isLoadingUser={Boolean(userId) && isLoadingUsers}
                            isUserError={Boolean(userId) && (isUsersError || (!isLoadingUsers && !user))}
                            submittedAt={task.request_date || task.create_date}
                            service={task.service}
                            project={getRecentJobProject(task, projectByGroupId)}
                        />
                    </Box>
                );
            })}
        </List>
    );
}

function ResourceProcesses() {
    const { resourceId } = useParams<{ resourceId: string }>();
    const { data: taskData, isLoading: isLoadingTasks } = useQuery(resourceQueries.tasks.byResourceId(resourceId));

    const groupIds = useMemo(
        () => [
            ...new Set(
                [...(taskData?.running ?? []), ...(taskData?.recent ?? [])]
                    .map((task) => task._group_id)
                    .filter((groupId): groupId is number => groupId !== undefined)
            ),
        ],
        [taskData?.recent, taskData?.running]
    );

    const { data: projects, isLoading: isLoadingProjects } = useQuery(projectQueries.byGroupIds.ids(groupIds));

    const userIds = useMemo(
        () =>
            [
                ...new Set(
                    [...(taskData?.running ?? []), ...(taskData?.recent ?? [])]
                        .map((task) => task.user_id)
                        .filter((userId): userId is string => Boolean(userId))
                ),
            ].sort(),
        [taskData?.recent, taskData?.running]
    );
    const {
        data: usersData,
        isLoading: isLoadingUsers,
        isError: isUsersError,
    } = useQuery(userQueries.byIds.ids(userIds, false));

    const projectByGroupId = useMemo(() => {
        const map = new Map<number, IProjectLite>();
        (projects ?? []).forEach((project) => {
            if (project.group_id !== undefined) {
                map.set(project.group_id, project);
            }
        });
        return map;
    }, [projects]);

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

    if (!resourceId) return null;

    const runningTasks = taskData?.running ?? [];
    const recentTasks = taskData?.recent ?? [];

    if (isLoadingTasks || isLoadingProjects) {
        return (
            <Stack spacing={2}>
                <PageSection title="Running">
                    <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
                </PageSection>
                <PageSection title="Recent">
                    <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
                </PageSection>
            </Stack>
        );
    }

    return (
        <Stack spacing={2}>
            <PageSection title={`Running (${runningTasks.length})`}>
                <ResourceJobList
                    tasks={runningTasks}
                    projectByGroupId={projectByGroupId}
                    usersById={usersById}
                    isLoadingUsers={isLoadingUsers}
                    isUsersError={isUsersError}
                />
            </PageSection>
            <PageSection title={`Recent (${recentTasks.length})`}>
                <ResourceJobList
                    tasks={recentTasks}
                    projectByGroupId={projectByGroupId}
                    usersById={usersById}
                    isLoadingUsers={isLoadingUsers}
                    isUsersError={isUsersError}
                />
            </PageSection>
        </Stack>
    );
}

export default ResourceProcesses;
