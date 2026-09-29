import PageSection from '@/components/PageSection';
import { IBossDBMetadataContributor } from '@/models/BossDB.model';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import { Users } from 'lucide-react';

function contributorRoles(contributor: IBossDBMetadataContributor) {
    const roles: string[] = [];
    if (contributor.Creator) roles.push('Creator');
    if (contributor.ContributorType && contributor.ContributorType !== 'Other') {
        roles.push(contributor.ContributorType);
    }
    return roles;
}

function BossDBContributorItem({ contributor }: { contributor: IBossDBMetadataContributor }) {
    const href = contributor.NameIdentifier?.startsWith('http') ? contributor.NameIdentifier : undefined;
    const roles = contributorRoles(contributor);

    return (
        <Box>
            <Typography variant="body2" fontWeight={600}>
                {href ? (
                    <Link href={href} target="_blank" rel="noreferrer">
                        {contributor.Name}
                    </Link>
                ) : (
                    contributor.Name
                )}
            </Typography>
            {contributor.Email && (
                <Typography variant="caption" color="text.secondary" display="block">
                    {contributor.Email}
                </Typography>
            )}
            {contributor.Affiliation && (
                <Typography variant="caption" color="text.secondary" display="block">
                    {contributor.Affiliation}
                </Typography>
            )}
            {roles.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                    {roles.map((role) => (
                        <Chip
                            key={role}
                            size="small"
                            label={role}
                            variant="outlined"
                            sx={{ height: 18, fontSize: '0.6875rem' }}
                        />
                    ))}
                </Box>
            )}
        </Box>
    );
}

function listedContributors(contributors?: IBossDBMetadataContributor[], creator?: IBossDBMetadataContributor | null) {
    const people = (contributors ?? []).filter((contributor) => contributor.Name);
    if (creator?.Name && !people.some((contributor) => contributor.Name === creator.Name)) {
        return [creator, ...people];
    }
    return people;
}

function BossDBContributors({
    contributors,
    creator,
}: {
    contributors?: IBossDBMetadataContributor[];
    creator?: IBossDBMetadataContributor | null;
}) {
    const people = listedContributors(contributors, creator);
    if (people.length === 0) return null;

    return (
        <PageSection title="Contributors" icon={<Users size={20} />} accent="datatypes">
            <Stack spacing={1.75}>
                {people.map((contributor, index) => (
                    <BossDBContributorItem key={`${contributor.Name}-${index}`} contributor={contributor} />
                ))}
            </Stack>
        </PageSection>
    );
}

export default BossDBContributors;
