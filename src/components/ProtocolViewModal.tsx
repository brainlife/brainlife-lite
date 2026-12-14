import { useMemo } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import BaseModal from '@/components/Layout/BaseModal';
import { DicompareEmbed, DicompareView } from '@/components/DicompareEmbed';
import { protocolQueries } from '@/domains/protocol/protocolQueries';

interface ProtocolViewModalProps {
    protocolId: string;
    version?: number;
    /** With label, "Check a session" opens dicompare to save a report for this visit type. */
    projectId?: string;
    label?: string;
    open: boolean;
    onClose: () => void;
}

function ProtocolViewModal({ protocolId, version, projectId, label, open, onClose }: ProtocolViewModalProps) {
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
    // a protocol is edited inside its organization; a project visit type is checked against inside the project
    const organizationId = data?.owner.kind === 'organization' ? data.owner.id : null;
    const action =
        projectId && label !== undefined
            ? { text: 'Check a session', to: `/projects/${projectId}/protocols/${encodeURIComponent(label)}/check` }
            : data?.can_edit && organizationId
              ? { text: 'Edit', to: `/organizations/${organizationId}/protocols/${protocolId}` }
              : null;

    return (
        <BaseModal
            open={open}
            onClose={onClose}
            maxWidth="lg"
            title={data ? `${data.name} v${data.version.version}` : 'Protocol'}
            body={
                isLoading ? (
                    <CircularProgress size={24} />
                ) : isError ? (
                    <Alert severity="error">There was an error loading this protocol.</Alert>
                ) : !view ? (
                    <Alert severity="info">You don't have access to this protocol.</Alert>
                ) : (
                    <DicompareEmbed view={view} />
                )
            }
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
