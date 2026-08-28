import PageSection from '@/components/PageSection';
import { IDandiVersionDetails, IDandiset } from '@/models/Dandi.model';
import { Link, Stack, Typography } from '@mui/material';
import { Calendar, ExternalLink, User } from 'lucide-react';
import { ReactNode } from 'react';

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Stack spacing={0.25}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            <Typography variant="body2">{children}</Typography>
        </Stack>
    );
}

function DANDIPageSidebar({
    dandiset,
    versionDetails,
}: {
    dandiset: IDandiset;
    versionDetails?: IDandiVersionDetails;
}) {
    const published = dandiset.most_recent_published_version;
    const filesVersion = published?.version || 'draft';

    return (
        <Stack spacing={4}>
            <PageSection title="Details" icon={<User size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    {dandiset.contact_person && <InfoRow label="Contact">{dandiset.contact_person}</InfoRow>}
                    <InfoRow label="Created">{new Date(dandiset.created).toLocaleDateString()}</InfoRow>
                    <InfoRow label="Modified">{new Date(dandiset.modified).toLocaleDateString()}</InfoRow>
                    <InfoRow label="Access">
                        {dandiset.embargo_status === 'OPEN' ? 'Open Access' : dandiset.embargo_status}
                    </InfoRow>
                    {dandiset.is_starred && <InfoRow label="Starred">Yes</InfoRow>}
                </Stack>
            </PageSection>

            <PageSection title="Links" icon={<ExternalLink size={20} />} accent="datatypes">
                <Stack spacing={1}>
                    <Link
                        href={`https://gui.dandiarchive.org/#/dandiset/${dandiset.identifier}/${filesVersion}/files?location=`}
                        target="_blank"
                        rel="noreferrer"
                        variant="body2"
                    >
                        Browse files
                    </Link>
                    {published && (
                        <Link
                            href={`https://dandiarchive.org/dandiset/${dandiset.identifier}/${published.version}`}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            View published version v{published.version}
                        </Link>
                    )}
                    {dandiset.draft_version && (
                        <Link
                            href={`https://gui.dandiarchive.org/#/dandiset/${dandiset.identifier}/draft/files?location=`}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            View draft version
                        </Link>
                    )}
                    {versionDetails?.doi && (
                        <Link
                            href={`https://doi.org/${versionDetails.doi}`}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            DOI: {versionDetails.doi}
                        </Link>
                    )}
                </Stack>
            </PageSection>

            <PageSection title="Dates" icon={<Calendar size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    {published && (
                        <InfoRow label="Published">{new Date(published.created).toLocaleDateString()}</InfoRow>
                    )}
                    {dandiset.draft_version && (
                        <InfoRow label="Draft last modified">
                            {new Date(dandiset.draft_version.modified).toLocaleDateString()}
                        </InfoRow>
                    )}
                </Stack>
            </PageSection>
        </Stack>
    );
}

export default DANDIPageSidebar;
