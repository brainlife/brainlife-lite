import PageSection from '@/components/Layout/PageSection';
import {
    formatAppsCount,
    formatIdentifiability,
    formatStandards,
    formatTier,
} from '@/features/Datatypes/DatatypePage.helpers';
import { IDataType } from '@/models/App.model';
import { Box, Link, Stack, Typography } from '@mui/material';
import { ReactNode } from 'react';

function Row({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box>
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}
            >
                {label}
            </Typography>
            {children}
        </Box>
    );
}

/** Standard, governance and apps count, from the datatype's fields; nothing for a datatype without them. */
function DatatypeAtAGlance({ datatype }: { datatype: IDataType }) {
    const standards = formatStandards(datatype.standards);
    const tier = formatTier(datatype.governance);
    const identifiability = datatype.governance?.identifiability;
    const identifiabilityText = formatIdentifiability(identifiability);
    const metadataCheck = datatype.governance?.metadata_check;
    const apps = formatAppsCount(datatype.apps);
    if (!standards && !tier && !identifiabilityText && !apps) return null;

    return (
        <PageSection title="At a glance">
            <Stack spacing={1.5}>
                {standards && (
                    <Row label="Standard">
                        <Typography variant="body2">{standards}</Typography>
                    </Row>
                )}
                {(tier || identifiabilityText) && (
                    <Row label="Governance">
                        {tier && <Typography variant="body2">{tier}</Typography>}
                        {tier &&
                            datatype.governance?.tier_conditions?.map((condition) => (
                                <Typography key={condition} variant="body2" color="text.secondary">
                                    {condition}
                                </Typography>
                            ))}
                        {identifiabilityText && (
                            <>
                                <Typography variant="body2">{identifiabilityText}</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    Identifiability:{' '}
                                    {identifiability?.url ? (
                                        <Link href={identifiability.url} target="_blank" rel="noopener">
                                            expert consensus
                                        </Link>
                                    ) : (
                                        'expert consensus'
                                    )}
                                    {'; not an MDTAA tier'}
                                    {identifiability?.review === 'unverified' && ' (provisional: not yet checked)'}
                                </Typography>
                            </>
                        )}
                        {metadataCheck?.applies && (
                            <Typography variant="body2" color="text.secondary">
                                Check the dataset&apos;s participant metadata with {metadataCheck.tool}.
                            </Typography>
                        )}
                    </Row>
                )}
                {apps && (
                    <Row label="Apps">
                        <Typography variant="body2">{apps}</Typography>
                    </Row>
                )}
            </Stack>
        </PageSection>
    );
}

export default DatatypeAtAGlance;
