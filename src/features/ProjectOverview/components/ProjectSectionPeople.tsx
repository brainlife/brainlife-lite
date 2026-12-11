import AvatarProfileList from '@/components/Avatar/AvatarProfileList';
import PageSection from '@/components/Layout/PageSection';
import { IProject } from '@/domains/project/Project.model';
import { Box, Stack, Typography } from '@mui/material';

function PeopleGroup({ title, userIds, emptyLabel }: { title: string; userIds: string[]; emptyLabel: string }) {
    return (
        <Box display="flex" flexDirection="column">
            <Typography variant="body1" color="primary">
                {title}
            </Typography>
            {userIds.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {emptyLabel}
                </Typography>
            ) : (
                <AvatarProfileList userIds={userIds} displayName="default" />
            )}
        </Box>
    );
}

function ProjectSectionPeople({ project }: { project: IProject }) {
    return (
        <PageSection title="">
            <Stack spacing={2.5}>
                <PeopleGroup title="Admins" userIds={project.admins || []} emptyLabel="No admins" />
                <PeopleGroup title="Members" userIds={project.members || []} emptyLabel="No members" />
                <PeopleGroup title="Guests" userIds={project.guests || []} emptyLabel="No guests" />
            </Stack>
        </PageSection>
    );
}

export default ProjectSectionPeople;
