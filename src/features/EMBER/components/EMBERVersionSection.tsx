import PageSection from '@/components/PageSection';
import { IDandiVersionDetails, IDandiset } from '@/models/Dandi.model';
import { Box, Link, Stack, Typography } from '@mui/material';
import { BookOpen } from 'lucide-react';
import DANDIContributors from '@/features/DANDI/components/DANDIContributors';
import DANDIDatasetSummary from '@/features/DANDI/components/DANDIDatasetSummary';
import { VersionField } from '@/features/DANDI/components/DANDIMetadataFields';
import DANDIVersionDetails from '@/features/DANDI/components/DANDIVersionDetails';
import { dandiIdentifierHref, dandiTermLabel } from '@/features/DANDI/components/DANDIVersionSection.helpers';

function EMBERVersionSection({
    dandiset,
    versionDetails,
}: {
    dandiset: IDandiset;
    versionDetails?: IDandiVersionDetails;
}) {
    const version = dandiset.most_recent_published_version || dandiset.draft_version;
    if (!version) return null;

    const relatedResources = versionDetails?.relatedResource?.filter((resource) => resource.name || resource.url) ?? [];
    const ethicsApprovals = versionDetails?.ethicsApproval?.filter((item) => item.name || item.identifier) ?? [];

    return (
        <Stack spacing={4}>
            <DANDIVersionDetails dandiset={dandiset} version={version} versionDetails={versionDetails} />
            <DANDIDatasetSummary assetsSummary={versionDetails?.assetsSummary} />
            <DANDIContributors contributors={versionDetails?.contributor} />

            {(relatedResources.length > 0 || ethicsApprovals.length > 0) && (
                <PageSection title="Related Resources" icon={<BookOpen size={20} />} accent="datatypes">
                    <Stack spacing={1.75}>
                        {relatedResources.map((resource, index) => {
                            const href = resource.url || dandiIdentifierHref(resource.identifier);
                            const meta = [resource.relation, resource.resourceType]
                                .filter((value): value is string => Boolean(value))
                                .map(dandiTermLabel)
                                .join(' · ');

                            return (
                                <Box key={`${resource.name}-${index}`}>
                                    <Typography variant="body2" fontWeight={600}>
                                        {href ? (
                                            <Link href={href} target="_blank" rel="noreferrer">
                                                {resource.name || resource.identifier || href}
                                            </Link>
                                        ) : (
                                            resource.name || resource.identifier || 'Related resource'
                                        )}
                                    </Typography>
                                    {meta && (
                                        <Typography variant="caption" color="text.secondary" display="block">
                                            {meta}
                                        </Typography>
                                    )}
                                </Box>
                            );
                        })}
                        {ethicsApprovals.map((approval, index) => {
                            const href = approval.url || dandiIdentifierHref(approval.identifier);

                            return (
                                <VersionField key={`${approval.name}-${index}`} label="Ethics approval">
                                    {href ? (
                                        <Link href={href} target="_blank" rel="noreferrer">
                                            {approval.name || approval.identifier}
                                        </Link>
                                    ) : (
                                        approval.name || approval.identifier
                                    )}
                                </VersionField>
                            );
                        })}
                    </Stack>
                </PageSection>
            )}
        </Stack>
    );
}

export default EMBERVersionSection;
