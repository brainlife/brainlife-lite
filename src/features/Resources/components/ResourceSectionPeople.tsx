import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import PageSection from '@/components/PageSection';
import { IResource } from '@/models/Resource.model';
import { Box, Stack, Typography } from '@mui/material';
import { Users } from 'lucide-react';

function ResourceSectionPeople({ resource }: { resource: IResource }) {
    return (
        <PageSection title="People" icon={<Users size={20} />} accent="resources">
            <Stack spacing={2.5}>
                <Box display="flex" flexDirection="column">
                    <Typography variant="subtitle2" color="primary" fontWeight="bold">
                        Owner
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                        User who registered this resource and can administer it.
                    </Typography>
                    {resource.user_id ? (
                        <AvatarProfileProjectUser userId={resource.user_id} displayName="default" />
                    ) : (
                        <Typography variant="body2" color="text.secondary">
                            Unknown
                        </Typography>
                    )}
                </Box>

                {(resource.admins ?? []).length > 0 && (
                    <Box display="flex" flexDirection="column">
                        <Typography variant="subtitle2" color="primary" fontWeight="bold">
                            Admins
                        </Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
                            Users who can administer this resource.
                        </Typography>
                        <Stack direction="row" flexWrap="wrap" spacing={1}>
                            {(resource.admins ?? []).map((adminId) => (
                                <AvatarProfileProjectUser key={adminId} userId={adminId} displayName="default" />
                            ))}
                        </Stack>
                    </Box>
                )}
            </Stack>
        </PageSection>
    );
}

export default ResourceSectionPeople;
