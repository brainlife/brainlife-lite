import useGetCitation from '@/hooks/useGetCitation';
import { AlertCircle } from 'lucide-react';
import CopyButton from '@components/CopyButton/CopyButton';
import { CircularProgress, Tooltip } from '@mui/material';

function CopyButtonCitation({ doi }: { doi: string | undefined }) {
    const { data, isLoading, isError } = useGetCitation(doi, 'application/x-bibtex');

    if (isLoading) {
        return <CircularProgress color="primary" size={20} />;
    }

    if (isError) {
        return (
            <Tooltip title="Could not load bibtex citation" placement="top">
                <AlertCircle color="orange" />
            </Tooltip>
        );
    }

    return <CopyButton tooltip="Copy bibtext citation" textToCopy={data || ''} />;
}

export default CopyButtonCitation;
