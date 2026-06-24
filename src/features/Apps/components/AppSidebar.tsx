import AvatarProfile from '@/components/AvatarProfile/AvatarProfile';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { IApp } from '@/models/App.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { Activity, Server, Tag, Users } from 'lucide-react';
import useAppRecentJobs from '../hooks/useAppRecentJobs';
import AppComputingResources from './AppComputingResources';
import AppPageSection from './AppPageSection';
import AppRecentJobsTable from './AppRecentJobsTable';

function AppSidebar({ app }: { app: IApp }) {
    const { tasks, getProjectForTask, isLoading: recentJobsIsLoading } = useAppRecentJobs(app._id);

    const maintainers = app.admins ?? [];
    const contributors = app.contributors ?? [];

    return (
        <Stack spacing={4}>
            {(app.tags ?? []).length > 0 && (
                <AppPageSection title="Tags" icon={<Tag size={20} />}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(app.tags ?? []).map((tag) => (
                            <Chip key={tag} size="small" label={tag} variant="outlined" sx={{ borderRadius: '4px' }} />
                        ))}
                    </Box>
                </AppPageSection>
            )}

            <AppPageSection title="Computing Resources" icon={<Server size={20} />}>
                <AppComputingResources app={app} />
            </AppPageSection>

            <AppPageSection title="Maintainers & Contributors" icon={<Users size={20} />}>
                <Stack spacing={2.5}>
                    <Box>
                        <Typography variant="subtitle2" color="primary" fontWeight="bold" gutterBottom>
                            Maintainers
                        </Typography>
                        {maintainers.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                No maintainers listed
                            </Typography>
                        ) : (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {maintainers.map((userId) => (
                                    <AvatarProfileProjectUser key={userId} userId={userId} showUsername />
                                ))}
                            </Box>
                        )}
                    </Box>

                    <Box>
                        <Typography variant="subtitle2" color="primary" fontWeight="bold" gutterBottom>
                            Contributors
                        </Typography>
                        {contributors.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                No contributors listed
                            </Typography>
                        ) : (
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                {contributors.map((contributor) => (
                                    <AvatarProfile
                                        key={contributor._id}
                                        user={{
                                            fullname: contributor.name,
                                            email: contributor.email ?? '',
                                        }}
                                        showUsername
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>
                </Stack>
            </AppPageSection>

            <AppPageSection title="Recent Jobs" icon={<Activity size={20} />}>
                <AppRecentJobsTable
                    tasks={tasks}
                    getProjectForTask={getProjectForTask}
                    isLoading={recentJobsIsLoading}
                />
            </AppPageSection>
        </Stack>
    );
}

export default AppSidebar;
