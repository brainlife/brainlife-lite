import PageSection from '@/ui/Layout/PageSection';
import { LevelIcon } from '@/domains/organization/OrganizationLevel';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { Link, Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

/** The organization that owns the resource; hidden when auth will not name it to the viewer, as on the classic page. */
function ResourceSectionOrganization({ organizationId }: { organizationId: string }) {
    const { data: organization } = useQuery(organizationQueries.detail(organizationId));
    if (!organization) return null;

    return (
        <PageSection title="Organization">
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                Organization that owns this resource.
            </Typography>
            <Stack direction="row" spacing={0.5} alignItems="center">
                <LevelIcon kind={organization.kind} />
                <Link component={RouterLink} to={`/organizations/${organization._id}`} variant="body2">
                    {organization.name}
                </Link>
            </Stack>
        </PageSection>
    );
}

export default ResourceSectionOrganization;
