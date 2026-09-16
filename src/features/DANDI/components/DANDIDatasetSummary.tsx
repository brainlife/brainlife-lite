import PageSection from '@/components/PageSection';
import { IDandiAssetsSummary } from '@/models/Dandi.model';
import { Grid, Stack } from '@mui/material';
import { Database } from 'lucide-react';
import { ChipField, NamedTypeChips, TermChip, VersionField } from './DANDIMetadataFields';

function DANDIDatasetSummary({ assetsSummary }: { assetsSummary?: IDandiAssetsSummary }) {
    const hasScientificSummary = Boolean(
        assetsSummary?.species?.length ||
            assetsSummary?.approach?.length ||
            assetsSummary?.dataStandard?.length ||
            assetsSummary?.measurementTechnique?.length ||
            assetsSummary?.variableMeasured?.length ||
            assetsSummary?.numberOfSubjects ||
            assetsSummary?.numberOfSamples ||
            assetsSummary?.numberOfCells
    );

    if (!hasScientificSummary || !assetsSummary) return null;

    return (
        <PageSection title="Dataset Summary" icon={<Database size={20} />} accent="datatypes">
            <Stack spacing={2}>
                <Grid container spacing={2}>
                    {assetsSummary.numberOfSubjects != null && (
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <VersionField label="Subjects">
                                {assetsSummary.numberOfSubjects.toLocaleString()}
                            </VersionField>
                        </Grid>
                    )}
                    {assetsSummary.numberOfSamples != null && (
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <VersionField label="Samples">
                                {assetsSummary.numberOfSamples.toLocaleString()}
                            </VersionField>
                        </Grid>
                    )}
                    {assetsSummary.numberOfCells != null && (
                        <Grid size={{ xs: 12, sm: 4 }}>
                            <VersionField label="Cells">{assetsSummary.numberOfCells.toLocaleString()}</VersionField>
                        </Grid>
                    )}
                </Grid>

                {assetsSummary.species?.length ? (
                    <ChipField label="Species">
                        <NamedTypeChips items={assetsSummary.species} />
                    </ChipField>
                ) : null}

                {assetsSummary.approach?.length ? (
                    <ChipField label="Approach">
                        <NamedTypeChips items={assetsSummary.approach} />
                    </ChipField>
                ) : null}

                {assetsSummary.dataStandard?.length ? (
                    <ChipField label="Data standards">
                        <NamedTypeChips items={assetsSummary.dataStandard} />
                    </ChipField>
                ) : null}

                {assetsSummary.measurementTechnique?.length ? (
                    <ChipField label="Measurement techniques">
                        <NamedTypeChips items={assetsSummary.measurementTechnique} />
                    </ChipField>
                ) : null}

                {assetsSummary.variableMeasured?.length ? (
                    <ChipField label="Variables measured">
                        {assetsSummary.variableMeasured.map((variable) => (
                            <TermChip key={variable} label={variable} />
                        ))}
                    </ChipField>
                ) : null}
            </Stack>
        </PageSection>
    );
}

export default DANDIDatasetSummary;
