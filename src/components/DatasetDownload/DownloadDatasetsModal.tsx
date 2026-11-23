import BaseModal from '@/components/Layout/BaseModal';
import CopyButton from '@/components/CopyButton/CopyButton';
import { Alert, Box, Button, Typography } from '@mui/material';
import { Download } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useEffect } from 'react';
import { buildCurlCommand, buildDownloadUrl } from './DownloadDatasetsModal.helpers';
import useDownloadToken from './useDownloadToken';

const commandBoxSx = {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    p: 1,
    bgcolor: 'surfaceMuted',
    borderRadius: 1,
} as const;

function CommandLine({
    label,
    copyLabel,
    command,
    disabled,
}: {
    label: string;
    copyLabel: string;
    command: string;
    disabled: boolean;
}) {
    return (
        <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                {label}
            </Typography>
            <Box sx={commandBoxSx}>
                <Typography component="code" variant="caption" sx={{ flex: 1, wordBreak: 'break-all' }}>
                    {command}
                </Typography>
                <CopyButton textToCopy={command} tooltip={copyLabel} disabled={disabled} />
            </Box>
        </Box>
    );
}

/** Mount only while open: the download token is requested on mount and the modal closes itself if that fails. */
function DownloadDatasetsModal({ datasetIds, onClose }: { datasetIds: string[]; onClose: () => void }) {
    const { token, isError } = useDownloadToken(true);
    const isSingle = datasetIds.length === 1;
    const ready = !!token;

    useEffect(() => {
        if (!isError) return;
        enqueueSnackbar('Could not prepare the download. Please try again.', { variant: 'error' });
        onClose();
    }, [isError, onClose]);

    const startDownload = () => {
        if (!token) return;
        enqueueSnackbar('Download will start soon..', { variant: 'info' });
        window.location.assign(buildDownloadUrl(datasetIds[0], token));
        onClose();
    };

    return (
        <BaseModal
            open
            onClose={onClose}
            title={isSingle ? 'Download dataset' : `Download ${datasetIds.length} datasets`}
            maxWidth="md"
            body={
                <>
                    {isSingle && (
                        <>
                            <Button
                                variant="contained"
                                startIcon={<Download size={16} />}
                                disabled={!ready}
                                onClick={startDownload}
                            >
                                Download
                            </Button>
                            <CommandLine
                                label="Or use the Brainlife CLI"
                                copyLabel="Copy CLI command"
                                command={`bl data download --id ${datasetIds[0]}`}
                                disabled={false}
                            />
                        </>
                    )}
                    <CommandLine
                        copyLabel="Copy curl command"
                        label={
                            isSingle
                                ? 'Or run this command in a terminal'
                                : 'Run this command in a terminal to download the selected datasets'
                        }
                        command={token ? buildCurlCommand(datasetIds, token) : 'Preparing download token...'}
                        disabled={!ready}
                    />
                    <Alert severity="warning" sx={{ mt: 2 }}>
                        This command includes a temporary token. Please do not share it.
                    </Alert>
                </>
            }
            actions={<Button onClick={onClose}>Close</Button>}
        />
    );
}

export default DownloadDatasetsModal;
