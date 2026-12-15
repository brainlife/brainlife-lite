import PageSection from '@/ui/Layout/PageSection';
import {
    GovernanceColor,
    formatIdentifiability,
    identifiabilityColor,
    tierColor,
} from '@/features/Datatypes/DatatypePage.helpers';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { Box, Chip, Link, Stack, Typography } from '@mui/material';
import { AppWindow, ArrowRight, Blocks, Fingerprint, ShieldCheck, TableProperties } from 'lucide-react';
import { ReactNode } from 'react';

function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
    return (
        <Box>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75, color: 'text.secondary' }}>
                {icon}
                <Typography variant="caption" sx={{ textTransform: 'uppercase', letterSpacing: 0.4, fontWeight: 600 }}>
                    {label}
                </Typography>
            </Stack>
            {children}
        </Box>
    );
}

/** A 1-5 consensus score as five segments, filled up to the score. */
function Score({ label, value, color }: { label: string; value: number; color: GovernanceColor }) {
    return (
        <Stack direction="row" spacing={1} alignItems="center" aria-label={`${label}: ${value} of 5`}>
            <Typography variant="caption" color="text.secondary" sx={{ width: 104, flexShrink: 0 }}>
                {label}
            </Typography>
            <Stack direction="row" spacing={0.5} sx={{ flex: 1 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                    <Box
                        key={n}
                        sx={{
                            flex: 1,
                            height: 6,
                            borderRadius: 3,
                            bgcolor: value >= n - 0.25 ? `${color}.main` : 'action.hover',
                        }}
                    />
                ))}
            </Stack>
            <Typography variant="caption" sx={{ width: 22, textAlign: 'right', fontWeight: 600 }}>
                {value}
            </Typography>
        </Stack>
    );
}

function Count({ n, one, many }: { n: number; one: string; many: string }) {
    return (
        <Box sx={{ flex: 1, px: 1.5, py: 1, borderRadius: 2, bgcolor: 'action.hover' }}>
            <Typography variant="h5" component="p" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                {n}
            </Typography>
            <Typography variant="caption" color="text.secondary">
                {n === 1 ? one : many}
            </Typography>
        </Box>
    );
}

/** Standard, governance and apps count, from the datatype's fields; nothing for a datatype without them. */
function DatatypeAtAGlance({ datatype }: { datatype: IDataType }) {
    const standards = datatype.standards ?? [];
    const governance = datatype.governance;
    const identifiability = governance?.identifiability;
    const identifiabilityText = formatIdentifiability(identifiability);
    const metadataCheck = governance?.metadata_check;
    const apps = datatype.apps;
    if (!standards.length && !governance?.tier && !identifiabilityText && !apps) return null;
    const classColor = identifiabilityColor(identifiability?.class);
    const rated = identifiability?.class && identifiability.class !== 'not rated';

    return (
        <PageSection title="At a glance">
            <Stack spacing={2.25}>
                {standards.length > 0 && (
                    <Row icon={<Blocks size={14} />} label="Standard">
                        <Stack direction="row" useFlexGap flexWrap="wrap" gap={0.75}>
                            {standards.map((s) => (
                                <Chip
                                    key={s.name}
                                    size="small"
                                    color="primary"
                                    variant={s.relation === 'format' ? 'outlined' : 'filled'}
                                    label={
                                        <>
                                            <Box component="span" sx={{ fontWeight: 600 }}>
                                                {s.name}
                                            </Box>
                                            {s.relation !== 'format' && (
                                                <Box component="span" sx={{ ml: 0.5, opacity: 0.75 }}>
                                                    {s.relation}
                                                </Box>
                                            )}
                                        </>
                                    }
                                />
                            ))}
                        </Stack>
                    </Row>
                )}
                {(governance?.tier || identifiabilityText) && (
                    <Row icon={<ShieldCheck size={14} />} label="Governance">
                        <Stack spacing={1.25}>
                            {governance?.tier ? (
                                <Box
                                    sx={{
                                        pl: 1.25,
                                        borderLeft: 3,
                                        borderColor: `${tierColor(governance.tier)}.main`,
                                    }}
                                >
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <Chip
                                            size="small"
                                            color={tierColor(governance.tier)}
                                            label={`Tier ${governance.tier}`}
                                            sx={{ fontWeight: 700 }}
                                        />
                                        <Typography variant="body2">
                                            {governance.tier_label ? `${governance.tier_label} (default)` : '(default)'}
                                        </Typography>
                                    </Stack>
                                    {governance.tier_conditions?.map((condition) => (
                                        <Stack
                                            key={condition}
                                            direction="row"
                                            spacing={0.5}
                                            alignItems="center"
                                            sx={{ mt: 0.5, color: 'text.secondary' }}
                                        >
                                            <ArrowRight size={12} />
                                            <Typography variant="body2" color="text.secondary">
                                                {condition}
                                            </Typography>
                                        </Stack>
                                    ))}
                                </Box>
                            ) : null}
                            {identifiabilityText && (
                                <Box sx={{ pl: 1.25, borderLeft: 3, borderColor: `${classColor}.main` }}>
                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        alignItems="center"
                                        sx={{ mb: rated ? 0.75 : 0 }}
                                    >
                                        <Chip
                                            size="small"
                                            color={classColor}
                                            icon={<Fingerprint size={13} />}
                                            label={rated ? identifiability!.class : identifiabilityText}
                                            sx={{ fontWeight: rated ? 700 : 400 }}
                                        />
                                        {rated && identifiability?.label && (
                                            <Typography variant="body2">{identifiability.label}</Typography>
                                        )}
                                    </Stack>
                                    {rated && identifiability?.reid != null && (
                                        <Score
                                            label="Re-identification"
                                            value={identifiability.reid}
                                            color={classColor}
                                        />
                                    )}
                                    {rated && identifiability?.singleout != null && (
                                        <Score
                                            label="Singling out"
                                            value={identifiability.singleout}
                                            color={classColor}
                                        />
                                    )}
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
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
                                </Box>
                            )}
                            {metadataCheck?.applies && (
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    sx={{ px: 1.25, py: 0.75, borderRadius: 2, bgcolor: 'action.hover' }}
                                >
                                    <TableProperties size={14} />
                                    <Typography variant="body2">
                                        Check the dataset&apos;s participant metadata with {metadataCheck.tool}.
                                    </Typography>
                                </Stack>
                            )}
                        </Stack>
                    </Row>
                )}
                {apps && (
                    <Row icon={<AppWindow size={14} />} label="Apps">
                        <Stack direction="row" spacing={1}>
                            <Count n={apps.input} one="App reads it" many="Apps read it" />
                            <Count n={apps.output} one="App writes it" many="Apps write it" />
                        </Stack>
                    </Row>
                )}
            </Stack>
        </PageSection>
    );
}

export default DatatypeAtAGlance;
