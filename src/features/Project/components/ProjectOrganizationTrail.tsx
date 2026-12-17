import { Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import OrganizationTrail from '@/domains/organization/OrganizationTrail';
import { trailItems } from '@/domains/organization/organizationPath';
import { organizationQueries } from '@/domains/organization/organizationQueries';

/** "Filed under UT Imaging Center › Example Lab › this project"; nothing for a project filed nowhere. */
function ProjectOrganizationTrail({
    project,
}: {
    project: { _id: string; name: string; organization?: string | null };
}) {
    const path = useQuery(organizationQueries.path(project.organization, project._id));
    if (!project.organization || !path.data) return null;
    return (
        <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2" color="text.secondary">
                Filed under
            </Typography>
            <OrganizationTrail
                label="Filed under"
                items={trailItems(path.data, { project: { id: project._id, name: project.name } })}
            />
        </Stack>
    );
}

export default ProjectOrganizationTrail;
