import { Box, Button } from '@mui/material';
import { DatabaseZap, DownloadIcon, XCircle } from 'lucide-react';
import { getDownloadSelectedLabel } from '../ProjectDataS3.helpers';
import type { S3Item } from '../s3.helpers';
import S3SelectionReferences from './S3SelectionReferences';

interface S3SelectionActionsProps {
    projectId: string | undefined;
    selectedItems: S3Item[];
    onSelectionClear: () => void;
    onDownload: () => void;
    onPathsCopy: () => void;
    onUseWithApps: () => void;
}

function S3SelectionActions({
    projectId,
    selectedItems,
    onSelectionClear,
    onDownload,
    onPathsCopy,
    onUseWithApps,
}: S3SelectionActionsProps) {
    return (
        <Box sx={{ mb: 1 }}>
            <Button onClick={onSelectionClear} size="small" variant="contained" color="error" sx={{ mr: 1 }}>
                <XCircle size={16} style={{ marginRight: '4px' }} />
                Unselect all
            </Button>
            <Button size="small" variant="contained" color="primary" onClick={onDownload}>
                <DownloadIcon style={{ marginRight: '4px' }} size={16} />
                Download {getDownloadSelectedLabel(selectedItems)}
            </Button>
            <Button size="small" variant="contained" color="primary" onClick={onPathsCopy} sx={{ ml: 1 }}>
                Copy Path
            </Button>
            <Button
                size="small"
                variant="contained"
                color="secondary"
                disabled={selectedItems.length === 0}
                onClick={onUseWithApps}
                sx={{ ml: 1 }}
            >
                <DatabaseZap style={{ marginRight: '4px' }} size={16} />
                Use with apps
            </Button>
            <S3SelectionReferences projectId={projectId} items={selectedItems} />
        </Box>
    );
}

export default S3SelectionActions;
