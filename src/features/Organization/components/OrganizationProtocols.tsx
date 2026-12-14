import { useState } from 'react';
import { Alert, Button, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import ProtocolViewModal from '@/components/ProtocolViewModal';
import { IProtocolRow } from '@/domains/protocol/protocolQueries';
import useCopyProtocol from '@/domains/protocol/useCopyProtocol';
import useCreateProtocol from '@/domains/protocol/useCreateProtocol';
import useUpdateProtocol from '@/domains/protocol/useUpdateProtocol';
import { dicompareBaseUrl, dicompareEditUrl } from '@/components/DicompareEmbed.helpers';
import { basedOnLabel, protocolRowActions } from '../OrganizationPage.helpers';
import ProtocolNameDialog, { MAX_NAME } from './ProtocolNameDialog';

interface Props {
    organizationId: string;
    kind: 'lab' | 'center';
    canEdit: boolean;
    protocols: IProtocolRow[];
}

type Dialog = { type: 'new' } | { type: 'rename' | 'copy'; row: IProtocolRow } | null;

const editUrl = (protocolId: string) =>
    dicompareEditUrl({
        base: dicompareBaseUrl(import.meta.env.VITE_DICOMPARE_URL),
        warehouseUrl: import.meta.env.VITE_WAREHOUSE_API_URL,
        protocolId,
    });

function OrganizationProtocols({ organizationId, kind, canEdit, protocols }: Props) {
    const [viewing, setViewing] = useState<string | null>(null);
    const [dialog, setDialog] = useState<Dialog>(null);
    const [created, setCreated] = useState<{ id: string; name: string } | null>(null);
    const copy = useCopyProtocol();
    const create = useCreateProtocol();
    const update = useUpdateProtocol();

    const closeDialog = () => {
        setDialog(null);
        copy.reset();
        create.reset();
        update.reset();
    };
    const handleCreateSubmit = ({ name, desc }: { name: string; desc: string }) =>
        create.mutate(
            { organizationId, name, desc },
            {
                onSuccess: (protocol) => {
                    setDialog(null);
                    setCreated({ id: protocol._id, name: protocol.name });
                    window.open(editUrl(protocol._id), '_blank', 'noopener,noreferrer');
                },
            }
        );

    return (
        <Stack spacing={1}>
            {canEdit ? (
                <Stack direction="row">
                    <Button size="small" variant="outlined" onClick={() => setDialog({ type: 'new' })}>
                        New protocol
                    </Button>
                </Stack>
            ) : null}
            {created ? (
                <Alert severity="success" onClose={() => setCreated(null)}>
                    {`Created ${created.name}. `}
                    <Link href={editUrl(created.id)} target="_blank" rel="noopener noreferrer">
                        Open in dicompare
                    </Link>{' '}
                    to add its acquisitions.
                </Alert>
            ) : null}
            {protocols.length === 0 ? <Alert severity="info">No protocols yet.</Alert> : null}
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
                                        href={editUrl(row._id)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open in dicompare
                                    </Button>
                                ) : null}
                                {actions.canRename ? (
                                    <Button size="small" onClick={() => setDialog({ type: 'rename', row })}>
                                        Rename
                                    </Button>
                                ) : null}
                                {actions.canCopyToLab ? (
                                    <Button size="small" onClick={() => setDialog({ type: 'copy', row })}>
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
            {dialog?.type === 'new' ? (
                <ProtocolNameDialog
                    title="New protocol"
                    description="It starts empty. After creating it you add its acquisitions in dicompare."
                    submitLabel="Create"
                    initialDesc=""
                    pending={create.isPending}
                    error={create.isError ? 'The protocol could not be created.' : null}
                    onSubmit={handleCreateSubmit}
                    onClose={closeDialog}
                />
            ) : null}
            {dialog?.type === 'rename' ? (
                <ProtocolNameDialog
                    title="Rename protocol"
                    submitLabel="Save"
                    initialName={dialog.row.name}
                    initialDesc={dialog.row.desc ?? ''}
                    pending={update.isPending}
                    error={update.isError ? 'The protocol could not be renamed.' : null}
                    onSubmit={({ name, desc }) =>
                        update.mutate({ protocolId: dialog.row._id, name, desc }, { onSuccess: closeDialog })
                    }
                    onClose={closeDialog}
                />
            ) : null}
            {dialog?.type === 'copy' ? (
                <ProtocolNameDialog
                    title="Copy to lab"
                    description="The copy is yours to change; the center protocol stays as it is."
                    submitLabel="Copy"
                    initialName={`${dialog.row.name} (lab copy)`.slice(0, MAX_NAME)}
                    pending={copy.isPending}
                    error={copy.isError ? 'The protocol could not be copied.' : null}
                    onSubmit={({ name }) =>
                        copy.mutate(
                            {
                                protocolId: dialog.row._id,
                                owner: { kind: 'organization', id: organizationId },
                                name,
                            },
                            { onSuccess: closeDialog }
                        )
                    }
                    onClose={closeDialog}
                />
            ) : null}
            {viewing ? <ProtocolViewModal protocolId={viewing} open onClose={() => setViewing(null)} /> : null}
        </Stack>
    );
}

export default OrganizationProtocols;
