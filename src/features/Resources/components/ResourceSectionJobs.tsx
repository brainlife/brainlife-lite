import PageSection from '@/components/PageSection';
import RecentJobListItem from '@/components/RecentJobListItem';
import { IProjectLite, projectQueries } from '@/hooks/projectQueries';
import { resourceQueries } from '@/hooks/resourceQueries';
import { ETaskStatus } from '@/models/Instance.model';
import { Box, Divider, List, Skeleton, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Activity } from 'lucide-react';
import { useMemo } from 'react';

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

function ResourceSectionJobsView({
    title,
    tasks,
    projectByGroupId,
}: {
    title: string;
    tasks: ResourceTask[];
    projectByGroupId: Map<number, IProjectLite>;
}) {
    return (
        <Box>
            <Typography
                variant="subtitle2"
                color="text.secondary"
                sx={{ mb: 1, position: 'sticky', top: 0, backgroundColor: 'background.paper' }}
            >
                {title} ({tasks.length})
            </Typography>
            {tasks.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No jobs
                </Typography>
            ) : (
                <List disablePadding>
                    {tasks.map((task, index) => (
                        <Box key={task._id ?? `${title}-${index}`}>
                            {index > 0 && <Divider />}
                            <RecentJobListItem
                                status={task.status}
                                statusMsg={task.status_msg}
                                userId={task.user_id}
                                submittedAt={task.request_date || task.create_date}
                                service={task.service}
                                project={getRecentJobProject(task, projectByGroupId)}
                            />
                        </Box>
                    ))}
                </List>
            )}
        </Box>
    );
}

function ResourceSectionJobs({ resourceId }: { resourceId: string }) {
    const { data: taskData, isLoading: isLoadingTasks } = useQuery(resourceQueries.tasks.byResourceId(resourceId));

    const groupIds = useMemo(
        () => [
            ...new Set(
                [...(taskData?.running ?? []), ...(taskData?.recent ?? [])]
                    .map((task) => task._group_id)
                    .filter((groupId) => groupId !== undefined)
            ),
        ],
        [taskData?.recent, taskData?.running]
    );

    const { data: projects, isLoading: isLoadingProjects } = useQuery(projectQueries.byGroupIds.ids(groupIds));

    const projectByGroupId = useMemo(() => {
        const map = new Map<number, IProjectLite>();
        (projects ?? []).forEach((project) => {
            if (project.group_id !== undefined) {
                map.set(project.group_id, project);
            }
        });
        return map;
    }, [projects]);

    if (isLoadingTasks || isLoadingProjects) {
        return (
            <PageSection title="Jobs" icon={<Activity size={20} />} accent="resources">
                <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 1 }} />
            </PageSection>
        );
    }

    return (
        <PageSection title="Jobs" icon={<Activity size={20} />} accent="resources">
            <Stack spacing={3}>
                <ResourceSectionJobsView
                    title="Running"
                    tasks={taskData?.running ?? []}
                    projectByGroupId={projectByGroupId}
                />
                <ResourceSectionJobsView
                    title="Recent"
                    tasks={taskData?.recent ?? []}
                    projectByGroupId={projectByGroupId}
                />
            </Stack>
        </PageSection>
    );
}

export default ResourceSectionJobs;
