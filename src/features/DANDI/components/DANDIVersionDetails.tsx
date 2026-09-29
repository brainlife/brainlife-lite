import PageSection from '@/components/PageSection';
import { IDandiVersion, IDandiVersionDetails, IDandiset } from '@/models/Dandi.model';
import { Grid, Link, Stack } from '@mui/material';
import { FilePenLine, FileText } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { ChipField, NamedTypeChips, TermChip, VersionField } from './DANDIMetadataFields';
import { dandiLicenseLabel } from './DANDIVersionSection.helpers';

function DANDIVersionDetails({
    dandiset,
    version,
    versionDetails,
}: {
    dandiset: IDandiset;
    version: IDandiVersion;
    versionDetails?: IDandiVersionDetails;
}) {
    const isDraft = version.version === 'draft';

    return (
        <PageSection
            title={isDraft ? 'Draft Version' : `Latest Published Version (v${version.version})`}
            icon={isDraft ? <FilePenLine size={20} /> : <FileText size={20} />}
            accent="datatypes"
        >
            <Stack spacing={2}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Name">{versionDetails?.name || version.name}</VersionField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Version">{isDraft ? 'draft' : version.version}</VersionField>
                    </Grid>
                    {versionDetails?.doi && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <VersionField label="DOI">
                                <Link href={`https://doi.org/${versionDetails.doi}`} target="_blank" rel="noreferrer">
                                    {versionDetails.doi}
                                </Link>
                            </VersionField>
                        </Grid>
                    )}
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Identifier">
                            {versionDetails?.identifier || dandiset.identifier}
                        </VersionField>
                    </Grid>
                    {!!versionDetails?.license?.length && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <VersionField label="License">
                                {versionDetails.license.map(dandiLicenseLabel).join(', ')}
                            </VersionField>
                        </Grid>
                    )}
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Assets">{version.asset_count.toLocaleString()} files</VersionField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Size">
                            {version.size != null ? prettyBytes(version.size) : null}
                        </VersionField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Created">
                            {new Date(versionDetails?.dateCreated || version.created).toLocaleDateString()}
                        </VersionField>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <VersionField label="Last modified">
                            {new Date(version.modified).toLocaleDateString()}
                        </VersionField>
                    </Grid>
                    {versionDetails?.datePublished && (
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <VersionField label="Published">
                                {new Date(versionDetails.datePublished).toLocaleDateString()}
                            </VersionField>
                        </Grid>
                    )}
                </Grid>

                {versionDetails?.citation && <VersionField label="Citation">{versionDetails.citation}</VersionField>}

                {version.release_notes?.trim() && (
                    <VersionField label="Release notes">{version.release_notes}</VersionField>
                )}

                {versionDetails?.about?.length ? (
                    <ChipField label="About">
                        <NamedTypeChips items={versionDetails.about} />
                    </ChipField>
                ) : null}

                {versionDetails?.keywords?.length ? (
                    <ChipField label="Keywords">
                        {versionDetails.keywords.map((keyword) => (
                            <TermChip key={keyword} label={keyword} />
                        ))}
                    </ChipField>
                ) : null}
            </Stack>
        </PageSection>
    );
}

export default DANDIVersionDetails;
