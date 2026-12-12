import AvatarProfileList from '@/components/Avatar/AvatarProfileList';
import PageSection from '@/components/Layout/PageSection';
import { IResource } from '@/domains/resource/Resource.model';
import { Box, Stack, Typography } from '@mui/material';

function ResourceSectionPeople({ resource }: { resource: IResource }) {
    return (
        <PageSection title="People">
            <Stack spacing={2}>
                <Box display="flex" flexDirection="column">
                    <Typography variant="body2" color="text.secondary">
                        Owner
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                        User who registered this resource and can administer it.
                    </Typography>
                    {resource.user_id ? (
                        <AvatarProfileList userIds={[resource.user_id]} displayName="default" />
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            Unknown
                        </Typography>
                    )}
                </Box>

                {(resource.admins ?? []).length > 0 && (
                    <Box display="flex" flexDirection="column">
                        <Typography variant="body2" color="text.secondary">
                            Admins
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                            Users who can administer this resource.
                        </Typography>
                        <AvatarProfileList userIds={resource.admins ?? []} displayName="default" />
                    </Box>
                )}
            </Stack>
        </PageSection>
    );
}

export default ResourceSectionPeople;
