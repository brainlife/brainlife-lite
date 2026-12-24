import PageSection from '@/ui/Layout/PageSection';
import { GovernanceColor, identifiabilityColor, tierColor } from '@/features/Datatypes/DatatypePage.helpers';
import { IDataType, IDatatypeStandard } from '@/domains/datatype/Datatype.model';
import { Box, Chip, Divider, Link, Stack, Tooltip, Typography } from '@mui/material';
import { Blocks, Fingerprint, Info, ShieldCheck, TableProperties } from 'lucide-react';
import { ReactNode } from 'react';

/** A dedicated, outlined slot with a heading as large as its content, so each cluster reads on its own. */
function Panel({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <Box
            component="section"
            aria-label={label}
            sx={{ border: 1, borderColor: 'divider', borderRadius: 2, p: 1.5, bgcolor: 'background.default' }}
        >
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 1.25 }}>
                <Box sx={{ display: 'inline-flex', color: 'primary.main' }}>{icon}</Box>
                <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                    {label}
                </Typography>
            </Stack>
            {children}
        </Box>
    );
}

function InfoHint({ text }: { text: string }) {
    return (
        <Tooltip title={text}>
            <Box component="span" aria-label={text} sx={{ display: 'inline-flex', color: 'text.secondary' }}>
                <Info size={14} />
            </Box>
        </Tooltip>
    );
}

/** A 1-5 consensus score as five segments, filled up to the score. */
function Score({ label, value, color }: { label: string; value: number; color: GovernanceColor }) {
    return (
        <Stack direction="row" spacing={1} alignItems="center" aria-label={`${label}: ${value} of 5`}>
            <Typography variant="body2" color="text.secondary" sx={{ width: 120, flexShrink: 0 }}>
                {label}
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ flex: 1 }}>
                {[1, 2, 3, 4, 5].map((step) => (
                    <Box
                        key={step}
                        sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: 3,
                            bgcolor: value >= step - 0.25 ? `${color}.main` : 'action.hover',
                        }}
                    />
                ))}
            </Stack>
            <Typography variant="body2" sx={{ width: 16, textAlign: 'right', fontWeight: 600 }}>
                {value}
            </Typography>
        </Stack>
    );
}

const RELATION: Record<IDatatypeStandard['relation'], string> = {
    equivalent: 'equivalent',
    partial: 'partial match',
    format: 'file format',
};

/** The standard as a chip, then what it corresponds to and how. */
function StandardRow({ standard }: { standard: IDatatypeStandard }) {
    return (
        <Stack direction="row" spacing={1} alignItems="center">
            <Chip
                color="primary"
                variant={standard.relation === 'format' ? 'outlined' : 'filled'}
                label={standard.name}
                sx={{ fontWeight: 700 }}
            />
            <Typography variant="body2" color="text.secondary">
                {standard.detail ? `${standard.detail} · ${RELATION[standard.relation]}` : RELATION[standard.relation]}
            </Typography>
        </Stack>
    );
}

function capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/** Standards and default governance, from the datatype's fields; nothing for a datatype without them. */
function DatatypeStandardsGovernance({ datatype }: { datatype: IDataType }) {
    const standards = datatype.standards;
    const governance = datatype.governance;
    const identifiability = governance?.identifiability;
    if (!standards && !governance?.tier && !identifiability?.class) return null;
    const rated = !!identifiability?.class && identifiability.class !== 'not rated';
    const classColor = identifiabilityColor(identifiability?.class);
    const provenance = [
        'Brain Imaging Privacy expert consensus: a separate scale from the sharing tier.',
        identifiability?.review === 'unverified' && 'Provisional: the match to this datatype is not yet checked.',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <PageSection title="Standards and governance">
            <Stack spacing={1.5}>
                {standards && (
                    <Panel icon={<Blocks size={18} />} label="Standards">
                        {standards.length === 0 ? (
                            <Typography variant="body2" color="text.secondary">
                                None
                            </Typography>
                        ) : (
                            <Stack spacing={1}>
                                {standards.map((standard) => (
                                    <StandardRow key={standard.name} standard={standard} />
                                ))}
                            </Stack>
                        )}
                    </Panel>
                )}
                {(governance?.tier || identifiability?.class) && (
                    <Panel icon={<ShieldCheck size={18} />} label="Governance">
                        <Stack spacing={1.25} divider={<Divider flexItem />}>
                            {governance?.tier ? (
                                <Box>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Chip
                                            color={tierColor(governance.tier)}
                                            label={`Tier ${governance.tier}`}
                                            sx={{ fontWeight: 700 }}
                                        />
                                        <Typography variant="body2" sx={{ flex: 1 }}>
                                            {governance.tier_label}
                                        </Typography>
                                        <InfoHint text="The sharing tier used by default (MDTAA risk tiers 1 to 5)." />
                                    </Stack>
                                    {governance.tier_conditions?.map((condition) => (
                                        <Typography
                                            key={condition}
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ mt: 0.75 }}
                                        >
                                            {condition}
                                        </Typography>
                                    ))}
                                </Box>
                            ) : null}
                            {identifiability?.class && (
                                <Box>
                                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: rated ? 1 : 0 }}>
                                        <Chip
                                            color={classColor}
                                            variant={rated ? 'filled' : 'outlined'}
                                            icon={<Fingerprint size={15} />}
                                            label={
                                                rated ? capitalize(identifiability.class) : 'Identifiability not rated'
                                            }
                                            sx={{ fontWeight: rated ? 700 : 400 }}
                                        />
                                        <Typography variant="body2" sx={{ flex: 1 }}>
                                            {rated && identifiability.url && identifiability.label && (
                                                <Link href={identifiability.url} target="_blank" rel="noopener">
                                                    {identifiability.label}
                                                </Link>
                                            )}
                                            {rated && !identifiability.url && identifiability.label}
                                        </Typography>
                                        <InfoHint text={provenance} />
                                    </Stack>
                                    {rated && identifiability.reid != null && (
                                        <Score
                                            label="Re-identification"
                                            value={identifiability.reid}
                                            color={classColor}
                                        />
                                    )}
                                    {rated && identifiability.singleout != null && (
                                        <Score
                                            label="Singling out"
                                            value={identifiability.singleout}
                                            color={classColor}
                                        />
                                    )}
                                </Box>
                            )}
                            {governance?.metadata_check?.applies && (
                                <Stack direction="row" spacing={1} alignItems="center">
                                    <Box sx={{ display: 'inline-flex', color: 'text.secondary' }}>
                                        <TableProperties size={16} />
                                    </Box>
                                    <Typography variant="body2">
                                        Check participant metadata with {governance.metadata_check.tool} before sharing.
                                    </Typography>
                                </Stack>
                            )}
                        </Stack>
                    </Panel>
                )}
            </Stack>
        </PageSection>
    );
}

export default DatatypeStandardsGovernance;
