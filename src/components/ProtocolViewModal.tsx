import { useMemo } from 'react';
import { Alert, Button, CircularProgress } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import BaseModal from '@/components/Layout/BaseModal';
import { DicompareEmbed, DicompareView } from '@/components/DicompareEmbed';
import { dicompareBaseUrl, dicompareEditUrl } from '@/components/DicompareEmbed.helpers';
import { protocolQueries } from '@/domains/protocol/protocolQueries';

interface ProtocolViewModalProps {
    protocolId: string;
    version?: number;
    /** With label, "Open in dicompare" lets dicompare save a report for this visit type. */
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
    const editUrl = data
        ? dicompareEditUrl({
              base: dicompareBaseUrl(import.meta.env.VITE_DICOMPARE_URL),
              warehouseUrl: import.meta.env.VITE_WAREHOUSE_API_URL,
              protocolId,
              projectId,
              label,
              version: data.version.version,
          })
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
                    {editUrl && (data?.can_edit || projectId) ? (
                        <Button href={editUrl} target="_blank" rel="noopener noreferrer" variant="outlined">
                            Open in dicompare
                        </Button>
                    ) : null}
                    <Button onClick={onClose}>Close</Button>
                </>
            }
        />
    );
}

export default ProtocolViewModal;
