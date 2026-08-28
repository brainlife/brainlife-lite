import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { IDandiset } from '@/models/Dandi.model';
import { Box, Button } from '@mui/material';
import { Download } from 'lucide-react';
import { enqueueSnackbar } from 'notistack';
import { useState } from 'react';
import DANDIDownloadDialog from './DANDIDownloadDialog';

function DANDITableActions({
    selectedAssetIds,
    identifier,
    dandiset,
}: {
    selectedAssetIds: string[];
    identifier: string;
    dandiset?: IDandiset | undefined | null;
}) {
    const [downloadOpen, setDownloadOpen] = useState(false);

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
            <Button
                variant="outlined"
                size="small"
                startIcon={<Download size={16} />}
                onClick={() => setDownloadOpen(true)}
            >
                Download Entire Dataset
            </Button>
            {selectedAssetIds.length > 0 && (
                <CopyDatasetsToProjectButton
                    datasetIds={selectedAssetIds}
                    onCopyToProject={async () => {
                        enqueueSnackbar(
                            'Copying DANDI assets into Project Data is not available yet. Warehouse registration is still being built.',
                            { variant: 'info' }
                        );
                    }}
                >
                    Copy {selectedAssetIds.length} to project
                </CopyDatasetsToProjectButton>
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
