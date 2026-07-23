import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import PageSection from '@/components/PageSection';
import { IProject } from '@/models/Project.model';
import { Box, Stack, Typography } from '@mui/material';
import { Users } from 'lucide-react';

function PeopleGroup({ title, userIds, emptyLabel }: { title: string; userIds: string[]; emptyLabel: string }) {
    return (
        <Box display="flex" flexDirection="column">
            <Typography variant="subtitle2" color="primary" fontWeight="bold">
                {title}
            </Typography>
            {userIds.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {emptyLabel}
                </Typography>
            ) : (
                <Box>
                    {userIds.map((userId) => (
                        <AvatarProfileProjectUser key={userId} userId={userId} displayName="default" />
                    ))}
                </Box>
            )}
        </Box>
    );
}

function ProjectSectionPeople({ project }: { project: IProject }) {
    return (
        <PageSection title="People" icon={<Users size={20} />} accent="projects">
            <Stack spacing={2.5}>
                <PeopleGroup title="Admins" userIds={project.admins || []} emptyLabel="No admins" />
                <PeopleGroup title="Members" userIds={project.members || []} emptyLabel="No members" />
                <PeopleGroup title="Guests" userIds={project.guests || []} emptyLabel="No guests" />
            </Stack>
        </PageSection>
    );
}

export default ProjectSectionPeople;
