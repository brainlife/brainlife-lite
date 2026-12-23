import PageSection from '@/ui/Layout/PageSection';
import { GovernanceColor, identifiabilityColor, tierColor } from '@/features/Datatypes/DatatypePage.helpers';
import { IDataType, IDatatypeStandard } from '@/domains/datatype/Datatype.model';
import { Box, Link, Stack, Tooltip, Typography } from '@mui/material';
import { Info } from 'lucide-react';
import { ReactNode } from 'react';

/** A group heading, the same size as the text under it so the two read as one. */
function Group({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box component="section" aria-label={label}>
            <Typography variant="subtitle2" component="h3" sx={{ fontWeight: 600, mb: 0.75 }}>
                {label}
            </Typography>
            <Stack spacing={1}>{children}</Stack>
        </Box>
    );
}

/** One fact: an optional colored dot, the main text, and a quieter second line. */
function Fact({
    color,
    children,
    note,
    info,
}: {
    color?: GovernanceColor | 'none';
    children: ReactNode;
    note?: ReactNode;
    info?: string;
}) {
    return (
        <Stack direction="row" spacing={1} alignItems="flex-start">
            {color && (
                <Box
                    aria-hidden
                    sx={{
                        width: 8,
                        height: 8,
                        mt: '7px',
                        borderRadius: '50%',
                        flexShrink: 0,
                        bgcolor: color === 'none' ? 'transparent' : `${color}.main`,
                    }}
                />
            )}
            <Box sx={{ minWidth: 0 }}>
                <Typography variant="body2" component="div">
                    {children}
                    {info && (
                        <Tooltip title={info}>
                            <Box
                                component="span"
                                aria-label={info}
                                sx={{
                                    ml: 0.5,
                                    color: 'text.secondary',
                                    verticalAlign: 'middle',
                                    display: 'inline-flex',
                                }}
                            >
                                <Info size={13} />
                            </Box>
                        </Tooltip>
                    )}
                </Typography>
                {note && (
                    <Typography variant="body2" color="text.secondary">
                        {note}
                    </Typography>
                )}
            </Box>
        </Stack>
    );
}

const RELATION: Record<IDatatypeStandard['relation'], string> = {
    equivalent: 'equivalent',
    partial: 'partial match',
    format: 'file format',
};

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
    const scores = [
        identifiability?.reid != null && `re-identification ${identifiability.reid} of 5`,
        identifiability?.singleout != null && `singling out ${identifiability.singleout} of 5`,
    ].filter(Boolean);
    const provenance = [
        'Brain Imaging Privacy expert consensus: a separate scale from the sharing tier.',
        identifiability?.review === 'unverified' && 'Provisional: the match to this datatype is not yet checked.',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <PageSection title="Standards and governance">
            <Stack spacing={2}>
                {standards && (
                    <Group label="Standards">
                        {standards.length === 0 ? (
                            <Fact>
                                <Box component="span" sx={{ color: 'text.secondary' }}>
                                    None
                                </Box>
                            </Fact>
                        ) : (
                            standards.map((s) => (
                                <Fact key={s.name}>
                                    <Box component="span" sx={{ fontWeight: 600 }}>
                                        {s.name}
                                    </Box>
                                    <Box component="span" sx={{ color: 'text.secondary' }}>
                                        {` · ${s.detail ? `${s.detail}, ` : ''}${RELATION[s.relation]}`}
                                    </Box>
                                </Fact>
                            ))
                        )}
                    </Group>
                )}
                {(governance?.tier || identifiability?.class) && (
                    <Group label="Governance">
                        {governance?.tier ? (
                            <Fact
                                color={tierColor(governance.tier)}
                                note={governance.tier_conditions?.join(' ')}
                                info="The sharing tier used by default (MDTAA risk tiers 1 to 5)."
                            >
                                <Box component="span" sx={{ fontWeight: 600 }}>
                                    Tier {governance.tier}
                                </Box>
                                {governance.tier_label && ` · ${governance.tier_label}`}
                            </Fact>
                        ) : null}
                        {identifiability?.class && (
                            <Fact
                                color={rated ? identifiabilityColor(identifiability.class) : 'secondary'}
                                note={scores.length ? capitalize(scores.join(', ')) : undefined}
                                info={provenance}
                            >
                                {rated ? (
                                    <>
                                        <Box component="span" sx={{ fontWeight: 600 }}>
                                            {capitalize(identifiability.class)}
                                        </Box>
                                        {identifiability.label && (
                                            <>
                                                {' · '}
                                                {identifiability.url ? (
                                                    <Link href={identifiability.url} target="_blank" rel="noopener">
                                                        {identifiability.label}
                                                    </Link>
                                                ) : (
                                                    identifiability.label
                                                )}
                                            </>
                                        )}
                                    </>
                                ) : (
                                    <Box component="span" sx={{ color: 'text.secondary' }}>
                                        Identifiability not rated
                                    </Box>
                                )}
                            </Fact>
                        )}
                        {governance?.metadata_check?.applies && (
                            <Fact
                                color="none"
                                note={`Check participant metadata with ${governance.metadata_check.tool} before sharing.`}
                            >
                                <Box component="span" sx={{ fontWeight: 600 }}>
                                    Participant metadata
                                </Box>
                            </Fact>
                        )}
                    </Group>
                )}
            </Stack>
        </PageSection>
    );
}

export default DatatypeStandardsGovernance;
