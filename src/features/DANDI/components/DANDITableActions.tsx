import { IDandiAsset, IDandiset } from '@/domains/dandi/Dandi.model';
import { Box, Button } from '@mui/material';
import { Download, X } from 'lucide-react';
import { useState } from 'react';
import DANDICopyToProject from './DANDICopyToProject';
import DANDIDownloadDialog from './DANDIDownloadDialog';

function DANDITableActions({
    selectedAssets,
    identifier,
    dandiset,
    version,
    disabled = false,
    onClearSelection,
}: {
    selectedAssets: IDandiAsset[];
    identifier: string;
    dandiset?: IDandiset | undefined | null;
    version: string;
    disabled?: boolean;
    onClearSelection?: () => void;
}) {
    const [downloadOpen, setDownloadOpen] = useState(false);
    const showSelectionActions = selectedAssets.length > 0 && !disabled;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Button
                variant="outlined"
                size="small"
                disabled={disabled}
                startIcon={<Download size={16} />}
                onClick={() => setDownloadOpen(true)}
            >
                Download Entire Dataset
            </Button>
            <DANDICopyToProject
                selectedAssets={selectedAssets}
                identifier={identifier}
                version={version}
                disabled={disabled}
            />
            {showSelectionActions && onClearSelection && (
                <Button variant="text" size="small" startIcon={<X size={14} />} onClick={onClearSelection}>
                    Clear selection
                </Button>
            )}
            <DANDIDownloadDialog
                open={downloadOpen}
                onClose={() => setDownloadOpen(false)}
                identifier={identifier}
                dandiset={dandiset}
            />
        </Box>
    );
}

export default DANDITableActions;
