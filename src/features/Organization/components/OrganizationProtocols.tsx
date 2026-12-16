import { LevelChip } from '@/domains/organization/OrganizationLevel';
import { useState } from 'react';
import { Alert, Button, Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import ProtocolViewModal from '@/domains/protocol/ProtocolViewModal';
import { IProtocolRow } from '@/domains/protocol/protocolQueries';
import useCopyProtocol from '@/domains/protocol/useCopyProtocol';
import useCreateProtocol from '@/domains/protocol/useCreateProtocol';
import useUpdateProtocol from '@/domains/protocol/useUpdateProtocol';
import { basedOnLabel, protocolRowActions, usageSummary } from '../OrganizationPage.helpers';
import ProtocolNameDialog, { MAX_NAME } from './ProtocolNameDialog';

interface Props {
    organizationId: string;
    kind: 'lab' | 'center';
    canEdit: boolean;
    protocols: IProtocolRow[];
}

type Dialog = { type: 'new' } | { type: 'rename' | 'copy'; row: IProtocolRow } | null;

const editPath = (organizationId: string, protocolId: string) =>
    `/organizations/${organizationId}/protocols/${protocolId}`;

function OrganizationProtocols({ organizationId, kind, canEdit, protocols }: Props) {
    const [viewing, setViewing] = useState<string | null>(null);
    const [dialog, setDialog] = useState<Dialog>(null);
    const navigate = useNavigate();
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
                // the new protocol is empty: go straight to dicompare to build it
                onSuccess: (protocol) => {
                    void navigate(editPath(organizationId, protocol._id));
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
                            {kind === 'lab' && row.scope === 'center' ? (
                                <LevelChip kind="center" label="Center protocol" />
                            ) : null}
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
                                    <Button size="small" component={RouterLink} to={editPath(organizationId, row._id)}>
                                        Edit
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
                        {row.usage && row.usage.projects + row.usage.hidden > 0 ? (
                            <Link
                                component={RouterLink}
                                to={`/organizations/${organizationId}/protocols/${row._id}/projects`}
                                variant="body2"
                                sx={{ display: 'inline-block', mt: 1 }}
                            >
                                {usageSummary(row.usage).join(' · ')}
                            </Link>
                        ) : (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                {usageSummary(row.usage).join(' · ')}
                            </Typography>
                        )}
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
