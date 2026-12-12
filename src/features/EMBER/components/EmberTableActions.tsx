import { IDandiset } from '@/domains/dandi/Dandi.model';
import { Box, Button } from '@mui/material';
import { Download, X } from 'lucide-react';
import { useState } from 'react';
import EmberCopyToProject from './EmberCopyToProject';
import EmberDownloadDialog from './EmberDownloadDialog';

function EmberTableActions({
    selectedAssetIds,
    assetDatatypes,
    identifier,
    dandiset,
    version,
    disabled,
    onClearSelection,
}: {
    selectedAssetIds: string[];
    assetDatatypes: Record<string, string>;
    identifier: string;
    dandiset?: IDandiset | undefined | null;
    version: string;
    disabled: boolean;
    onClearSelection: () => void;
}) {
    const [downloadOpen, setDownloadOpen] = useState(false);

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

            {selectedAssetIds.length > 0 && !disabled && (
                <>
                    <EmberCopyToProject
                        selectedAssetIds={selectedAssetIds}
                        assetDatatypes={assetDatatypes}
                        identifier={identifier}
                        version={version}
                        disabled={disabled}
                    />
                    <Button variant="text" size="small" startIcon={<X size={14} />} onClick={onClearSelection}>
                        Clear selection
                    </Button>
                </>
            )}
            <EmberDownloadDialog
                open={downloadOpen}
                onClose={() => setDownloadOpen(false)}
                identifier={identifier}
                dandiset={dandiset}
            />
        </Box>
    );
}

export default EmberTableActions;
