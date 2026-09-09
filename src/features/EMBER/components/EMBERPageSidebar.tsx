import PageSection from '@/components/PageSection';
import { IEmberDataset } from '@/models/Ember.model';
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

function EMBERPageSidebar({ dataset }: { dataset: IEmberDataset }) {
    const published = dataset.most_recent_published_version;
    const filesVersion = published?.version || 'draft';

    return (
        <Stack spacing={4}>
            <PageSection title="Details" icon={<User size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    {dataset.contact_person && <InfoRow label="Contact">{dataset.contact_person}</InfoRow>}
                    <InfoRow label="Created">{new Date(dataset.created).toLocaleDateString()}</InfoRow>
                    <InfoRow label="Modified">{new Date(dataset.modified).toLocaleDateString()}</InfoRow>
                    <InfoRow label="Access">
                        {dataset.embargo_status === 'OPEN' ? 'Open Access' : dataset.embargo_status}
                    </InfoRow>
                    {dataset.is_starred && <InfoRow label="Starred">Yes</InfoRow>}
                </Stack>
            </PageSection>

            <PageSection title="Links" icon={<ExternalLink size={20} />} accent="datatypes">
                <Stack spacing={1}>
                    <Link
                        href={`https://dandi.emberarchive.org/dandiset/${dataset.identifier}/${filesVersion}/files?location=`}
                        target="_blank"
                        rel="noreferrer"
                        variant="body2"
                    >
                        Browse files
                    </Link>
                    {published && (
                        <Link
                            href={`https://dandi.emberarchive.org/dandiset/${dataset.identifier}/${published.version}`}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            View published version v{published.version}
                        </Link>
                    )}
                    {dataset.draft_version && (
                        <Link
                            href={`https://dandi.emberarchive.org/dandiset/${dataset.identifier}/draft/files?location=`}
                            target="_blank"
                            rel="noreferrer"
                            variant="body2"
                        >
                            View draft version
                        </Link>
                    )}
                    <Link
                        href={`https://api-dandi.emberarchive.org/api/dandisets/${dataset.identifier}/`}
                        target="_blank"
                        rel="noreferrer"
                        variant="body2"
                    >
                        API Details
                    </Link>
                </Stack>
            </PageSection>

            <PageSection title="Dates" icon={<Calendar size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    {published && (
                        <InfoRow label="Published">{new Date(published.created).toLocaleDateString()}</InfoRow>
                    )}
                    {dataset.draft_version && (
                        <InfoRow label="Draft last modified">
                            {new Date(dataset.draft_version.modified).toLocaleDateString()}
                        </InfoRow>
                    )}
                </Stack>
            </PageSection>
        </Stack>
    );
}

export default EMBERPageSidebar;
