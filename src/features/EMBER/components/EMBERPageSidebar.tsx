import PageSection from '@/components/PageSection';
import { emberQueries } from '@/hooks/emberQueries';
import { IDandiVersion, IDandiVersionDetails, IDandiset } from '@/models/Dandi.model';
import { Stack, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { History, User } from 'lucide-react';
import { ReactNode, useMemo } from 'react';
import EmberVersionListItem from './EmberVersionListItem';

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

function sortEmberVersions(versions: IDandiVersion[]) {
    return [...versions].sort((a, b) => {
        if (a.version === 'draft') return -1;
        if (b.version === 'draft') return 1;
        return new Date(b.created).getTime() - new Date(a.created).getTime();
    });
}

function EMBERPageSidebar({
    dandiset,
    versionDetails,
}: {
    dandiset: IDandiset;
    versionDetails?: IDandiVersionDetails;
}) {
    const { data: versionsData, isLoading } = useQuery(emberQueries.versions(dandiset.identifier));
    const latestPublishedVersion = dandiset.most_recent_published_version?.version;
    const versions = useMemo(() => {
        if (versionsData?.results?.length) {
            return sortEmberVersions(versionsData.results);
        }

        return sortEmberVersions(
            [dandiset.draft_version, dandiset.most_recent_published_version].filter(
                (version): version is IDandiVersion => Boolean(version)
            )
        );
    }, [dandiset.draft_version, dandiset.most_recent_published_version, versionsData?.results]);

    return (
        <Stack spacing={4}>
            <PageSection title="Details" icon={<User size={20} />} accent="datatypes">
                <Stack spacing={2}>
                    {dandiset.contact_person && <InfoRow label="Contact">{dandiset.contact_person}</InfoRow>}
                    {versionDetails?.access?.map((access, index) => (
                        <InfoRow key={index} label="Access">
                            {access.status} {access.embargoedUntil ? `(embargoed until ${access.embargoedUntil})` : ''}
                        </InfoRow>
                    ))}
                    {dandiset.is_starred && <InfoRow label="Starred">Yes</InfoRow>}
                </Stack>
            </PageSection>

            <PageSection title="Versions" icon={<History size={20} />} accent="datatypes">
                {isLoading && versions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        Loading versions…
                    </Typography>
                ) : versions.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No versions found.
                    </Typography>
                ) : (
                    <Stack
                        spacing={1.25}
                        sx={{
                            maxHeight: { md: 480 },
                            overflowY: 'auto',
                            pr: 0.5,
                        }}
                    >
                        {versions.map((version) => (
                            <EmberVersionListItem
                                key={version.version}
                                version={version}
                                identifier={dandiset.identifier}
                                isLatestPublished={version.version === latestPublishedVersion}
                            />
                        ))}
                    </Stack>
                )}
            </PageSection>
        </Stack>
    );
}

export default EMBERPageSidebar;
