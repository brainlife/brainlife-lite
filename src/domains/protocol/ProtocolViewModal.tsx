import { useMemo } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import BaseModal from '@/ui/Layout/BaseModal';
import { DicompareEmbed, DicompareView } from '@/ui/DicompareEmbed';
import { protocolQueries } from '@/domains/protocol/protocolQueries';

interface ProtocolViewModalProps {
    protocolId: string;
    version?: number;
    /** With label, "Check a session" opens dicompare to save a report for this visit type. */
    projectId?: string;
    label?: string;
    /** the viewer's role lets them check sessions (project admin, member or platform administrator) */
    canCheckSessions?: boolean;
    open: boolean;
    onClose: () => void;
}

function ProtocolViewBody({
    view,
    isLoading,
    isError,
}: {
    view: DicompareView | null;
    isLoading: boolean;
    isError: boolean;
}) {
    if (isLoading) return <CircularProgress size={24} />;
    if (isError) return <Alert severity="error">There was an error loading this protocol.</Alert>;
    if (!view) return <Alert severity="info">You don't have access to this protocol.</Alert>;
    return <DicompareEmbed view={view} />;
}

function ProtocolViewModal({
    protocolId,
    version,
    projectId,
    label,
    canCheckSessions = false,
    open,
    onClose,
}: ProtocolViewModalProps) {
    const { data, isLoading, isError } = useQuery({ ...protocolQueries.detail(protocolId, version), enabled: open });
    const view = useMemo<DicompareView | null>(
        () =>
            data
                ? {
                      kind: 'schema',
                      schema: data.version.schema,
                      name: data.name,
                      version: data.version.version,
                      basedOn: data.based_on ?? undefined,
                  }
                : null,
        [data]
    );
    // a protocol is edited in the organization or project that owns it; a visit type is checked inside the project
    const ownerId = data?.owner.id;
    let action: { text: string; to: string } | null = null;
    if (projectId && label !== undefined) {
        if (canCheckSessions) {
            action = {
                text: 'Check a session',
                to: `/projects/${projectId}/protocols/${encodeURIComponent(label)}/check`,
            };
        }
    } else if (data?.can_edit && ownerId) {
        const base =
            data.owner.kind === 'project'
                ? `/projects/${ownerId}/protocols/edit`
                : `/organizations/${ownerId}/protocols`;
        action = { text: 'Edit', to: `${base}/${protocolId}` };
    }

    return (
        <BaseModal
            open={open}
            onClose={onClose}
            maxWidth="lg"
            title={data ? `${data.name} v${data.version.version}` : 'Protocol'}
            body={<ProtocolViewBody view={view} isLoading={isLoading} isError={isError} />}
            actions={
                <>
                    {action ? (
                        <Button component={RouterLink} to={action.to} variant="outlined" onClick={onClose}>
                            {action.text}
                        </Button>
                    ) : null}
                    <Button onClick={onClose}>Close</Button>
                </>
            }
        />
    );
}

export default ProtocolViewModal;
