import { citationQueries } from '@/domains/citation/citationQueries';
import { CircularProgress, IconButton, Tooltip } from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckIcon, CopyIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useState } from 'react';

function CopyCitationIcon({ isFetching, showIsCopied }: { isFetching: boolean; showIsCopied: boolean }) {
    if (isFetching) return <CircularProgress color="primary" size={16} />;
    if (showIsCopied) return <CheckIcon color="green" size={16} />;
    return <CopyIcon size={16} />;
}

function CopyButtonCitation({ doi }: { doi: string | undefined }) {
    const queryClient = useQueryClient();
    const { enqueueSnackbar } = useSnackbar();
    const [isFetching, setIsFetching] = useState(false);
    const [isError, setIsError] = useState(false);
    const [showIsCopied, setShowIsCopied] = useState(false);

    const handleCopy = async () => {
        if (!doi) return;

        if (!window.isSecureContext) {
            enqueueSnackbar({
                message: 'Could not copy in insecure browser',
                variant: 'warning',
            });
            return;
        }

        setIsFetching(true);
        setIsError(false);

        try {
            const bibtex = await queryClient.fetchQuery(citationQueries.byDoi(doi, 'application/x-bibtex'));
            await navigator.clipboard.writeText(bibtex || '');
            setShowIsCopied(true);
            enqueueSnackbar({
                message: 'Citation Copied',
                variant: 'success',
            });
            setTimeout(() => {
                setShowIsCopied(false);
            }, 2000);
        } catch {
            setIsError(true);
        } finally {
            setIsFetching(false);
        }
    };

    if (isError) {
        return (
            <Tooltip title="Could not load bibtex citation. Click to retry." placement="top">
                <IconButton onClick={() => void handleCopy()} aria-label="Retry copy bibtex citation">
                    <AlertCircle color="orange" size={16} />
                </IconButton>
            </Tooltip>
        );
    }

    return (
        <Tooltip title="Copy bibtext citation" placement="top">
            <IconButton
                onClick={() => void handleCopy()}
                aria-label="Copy bibtext citation"
                disabled={!doi || isFetching}
            >
                <CopyCitationIcon isFetching={isFetching} showIsCopied={showIsCopied} />
            </IconButton>
        </Tooltip>
    );
}

export default CopyButtonCitation;
