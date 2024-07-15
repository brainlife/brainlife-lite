import { Spinner, Tooltip } from '@chakra-ui/react';
import useGetCitation from '@/hooks/useGetCitation';
import { AlertCircle } from 'lucide-react';
import CopyButton from '@components/CopyButton/CopyButton';

function CopyButtonCitation({ doi }: { doi: string | undefined }) {
    const { data, isLoading, isError } = useGetCitation(doi, 'application/x-bibtex');

    if (isLoading) {
        return <Spinner size="md" color="primary" />;
    }

    if (isError) {
        return (
            <Tooltip label="Could not load bibtex citation" placement="left">
                <AlertCircle color="orange" />
            </Tooltip>
        );
    }

    return <CopyButton tooltip="Copy bibtext citation" textToCopy={data || ''} />;
}

export default CopyButtonCitation;
