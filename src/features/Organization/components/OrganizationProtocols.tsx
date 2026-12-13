import { useState } from 'react';
import { Alert, Button, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ProtocolViewModal from '@/components/ProtocolViewModal';
import { IProtocolRow } from '@/domains/protocol/protocolQueries';
import useCopyProtocol from '@/domains/protocol/useCopyProtocol';
import { dicompareBaseUrl, dicompareEditUrl } from '@/components/DicompareEmbed.helpers';
import { basedOnLabel, protocolRowActions } from '../OrganizationPage.helpers';

interface Props {
    organizationId: string;
    kind: 'lab' | 'center';
    canEdit: boolean;
    protocols: IProtocolRow[];
}

function OrganizationProtocols({ organizationId, kind, canEdit, protocols }: Props) {
    const [viewing, setViewing] = useState<string | null>(null);
    const copy = useCopyProtocol();

    if (protocols.length === 0) return <Alert severity="info">No protocols yet.</Alert>;

    return (
        <Stack spacing={1}>
            {copy.isError ? <Alert severity="error">The protocol could not be copied.</Alert> : null}
            {protocols.map((row) => {
                const actions = protocolRowActions(row, { kind, canEdit });
                const based = basedOnLabel(row.based_on);
                return (
                    <Paper key={row._id} elevation={0} sx={{ p: 2 }}>
                        <Stack direction="row" spacing={1} useFlexGap alignItems="center" flexWrap="wrap">
                            <Typography variant="subtitle1" color="primary.main">
                                {row.name}
                            </Typography>
                            <Chip size="small" label={`v${row.current_version}`} />
                            {based ? (
                                <Typography variant="body2" color="text.secondary">
                                    {based}
                                </Typography>
                            ) : null}
                            {row.based_on?.newer ? (
                                <Chip size="small" color="warning" label="Newer version available" />
                            ) : null}
                            <Stack direction="row" spacing={1} sx={{ ml: 'auto' }}>
                                <Button size="small" onClick={() => setViewing(row._id)}>
                                    View
                                </Button>
                                {actions.canOpenInDicompare ? (
                                    <Button
                                        size="small"
                                        href={dicompareEditUrl({
                                            base: dicompareBaseUrl(import.meta.env.VITE_DICOMPARE_URL),
                                            warehouseUrl: import.meta.env.VITE_WAREHOUSE_API_URL,
                                            protocolId: row._id,
                                        })}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open in dicompare
                                    </Button>
                                ) : null}
                                {actions.canCopyToLab ? (
                                    <Button
                                        size="small"
                                        disabled={copy.isPending}
                                        onClick={() =>
                                            copy.mutate({
                                                protocolId: row._id,
                                                owner: { kind: 'organization', id: organizationId },
                                            })
                                        }
                                    >
                                        Copy to lab
                                    </Button>
                                ) : null}
                            </Stack>
                        </Stack>
                        {row.projects?.length ? (
                            <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                                {row.projects.map((p) => (
                                    <Link key={p._id} component={RouterLink} to={`/projects/${p._id}`} variant="body2">
                                        {p.name}
                                        {p.labels.length ? ` (${p.labels.join(', ')})` : ''}
                                    </Link>
                                ))}
                            </Stack>
                        ) : null}
                    </Paper>
                );
            })}
            {viewing ? <ProtocolViewModal protocolId={viewing} open onClose={() => setViewing(null)} /> : null}
        </Stack>
    );
}

export default OrganizationProtocols;
