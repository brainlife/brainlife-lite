import AvatarProfile from '@/components/AvatarProfile/AvatarProfile';
import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import { IApp } from '@/models/App.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import { Activity, Server, Tag, Users } from 'lucide-react';
import AppComputingResources from './AppComputingResources';
import PageSection from '@/components/PageSection';
import AppRecentJobsTable from './AppRecentJobsTable';

function AppSidebar({ app }: { app: IApp }) {
    const maintainers = app.admins ?? [];
    const contributors = app.contributors ?? [];

    return (
        <Stack spacing={4}>
            {(app.tags ?? []).length > 0 && (
                <PageSection title="Tags" icon={<Tag size={20} />} accent="apps">
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(app.tags ?? []).map((tag) => (
                            <Chip key={tag} size="small" label={tag} variant="outlined" sx={{ borderRadius: '4px' }} />
                        ))}
                    </Box>
                </PageSection>
            )}

            <PageSection title="Computing Resources" icon={<Server size={20} />} accent="apps">
                <AppComputingResources app={app} />
            </PageSection>

            <PageSection title="Maintainers & Contributors" icon={<Users size={20} />} accent="apps">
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
                                    <AvatarProfileProjectUser key={userId} userId={userId} displayName="default" />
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
                                        displayName="default"
                                    />
                                ))}
                            </Box>
                        )}
                    </Box>
                </Stack>
            </PageSection>

            <PageSection title="Recent Jobs" icon={<Activity size={20} />} accent="apps">
                <AppRecentJobsTable github={app.github} />
            </PageSection>
        </Stack>
    );
}

export default AppSidebar;
