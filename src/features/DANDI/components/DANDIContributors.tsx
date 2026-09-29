import PageSection from '@/components/PageSection';
import { IDandiContributor } from '@/models/Dandi.model';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import { Users } from 'lucide-react';
import { dandiIdentifierHref, dandiTermLabel } from './DANDIVersionSection.helpers';

function ContributorItem({ contributor }: { contributor: IDandiContributor }) {
    const href = dandiIdentifierHref(contributor.identifier) || contributor.url;
    const roles = contributor.roleName?.map(dandiTermLabel) ?? [];
    const affiliations = contributor.affiliation?.map((affiliation) => affiliation.name).filter(Boolean) ?? [];

    return (
        <Box>
            <Typography variant="body2" fontWeight={600}>
                {href ? (
                    <Link href={href} target="_blank" rel="noreferrer">
                        {contributor.name}
                    </Link>
                ) : (
                    contributor.name
                )}
            </Typography>
            {contributor.email && (
                <Typography variant="caption" color="text.secondary" display="block">
                    {contributor.email}
                </Typography>
            )}
            {affiliations.length > 0 && (
                <Typography variant="caption" color="text.secondary" display="block">
                    {affiliations.join(' · ')}
                </Typography>
            )}
            {contributor.awardNumber && (
                <Typography variant="caption" color="text.secondary" display="block">
                    Award: {contributor.awardNumber}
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

function DANDIContributors({ contributors }: { contributors?: IDandiContributor[] }) {
    const people = contributors?.filter((contributor) => contributor.schemaKey === 'Person') ?? [];
    const organizations = contributors?.filter((contributor) => contributor.schemaKey !== 'Person') ?? [];

    if (people.length === 0 && organizations.length === 0) return null;

    return (
        <PageSection title="Contributors" icon={<Users size={20} />} accent="datatypes">
            <Stack spacing={2.5}>
                {people.length > 0 && (
                    <Stack spacing={1.75}>
                        {people.map((contributor, index) => (
                            <ContributorItem key={`${contributor.name}-${index}`} contributor={contributor} />
                        ))}
                    </Stack>
                )}
                {organizations.length > 0 && (
                    <Box>
                        <Typography sx={{ display: 'block', mb: 1 }}>Funding and organizations</Typography>
                        <Stack spacing={1.75}>
                            {organizations.map((contributor, index) => (
                                <ContributorItem key={`${contributor.name}-${index}`} contributor={contributor} />
                            ))}
                        </Stack>
                    </Box>
                )}
            </Stack>
        </PageSection>
    );
}

export default DANDIContributors;
