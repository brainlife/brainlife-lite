import AvatarProfile from '@/components/Avatar/AvatarProfile';
import AvatarProfileList from '@/components/Avatar/AvatarProfileList';
import PageSection from '@/components/Layout/PageSection';
import { IApp } from '@/domains/app/App.model';
import { Box, Chip, Stack, Typography } from '@mui/material';
import AppComputingResources from './AppComputingResources';
import AppConfigurations from './AppConfigurations';
import AppUsage from './AppUsage';

function AppSidebar({ app }: { app: IApp }) {
    const maintainers = app.admins ?? [];
    const contributors = app.contributors ?? [];

    return (
        <Stack spacing={2}>
            {(app.tags ?? []).length > 0 && (
                <PageSection title="Tags">
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {(app.tags ?? []).map((tag) => (
                            <Chip key={tag} size="small" label={tag} variant="outlined" sx={{ borderRadius: '4px' }} />
                        ))}
                    </Box>
                </PageSection>
            )}

            <PageSection title="Configuration">
                <AppConfigurations app={app} />
            </PageSection>

            <PageSection title="People">
                <Stack spacing={2.5}>
                    <Box>
                        <Typography variant="body2" color="primary" gutterBottom>
                            Maintainers
                        </Typography>
                        {maintainers.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                No maintainers listed
                            </Typography>
                        ) : (
                            <AvatarProfileList userIds={maintainers} displayName="default" />
                        )}
                    </Box>

                    <Box>
                        <Typography variant="body2" color="primary" gutterBottom>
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
            <PageSection title="Usage">
                <AppUsage app={app} />
            </PageSection>
            <PageSection title="Computing Resources">
                <AppComputingResources app={app} />
            </PageSection>
        </Stack>
    );
}

export default AppSidebar;
