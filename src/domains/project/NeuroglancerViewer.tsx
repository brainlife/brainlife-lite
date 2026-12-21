import { useEffect, useRef, useState } from 'react';
import { Box, Alert, IconButton, Tooltip } from '@mui/material';
import { OpenInNew, Info } from '@mui/icons-material';
import { generateNeuroglancerUrl, NeuroglancerOptions } from '@/lib/neuroglancer.utils';
import { IProject } from '@/domains/project/Project.model';

interface NeuroglancerViewerProps {
    fileUrl: string;
    fileName: string;
    project?: IProject | null;
    bucketName?: string;
    currentPath?: string;
    options?: NeuroglancerOptions;
    onError?: (error: string) => void;
}

const NeuroglancerViewer: React.FC<NeuroglancerViewerProps> = ({ fileUrl, fileName, options = {}, onError }) => {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    let neuroglancerUrl: string | null = null;
    let generationError: string | null = null;
    try {
        neuroglancerUrl = generateNeuroglancerUrl(fileUrl, fileName, options);
        if (!neuroglancerUrl) generationError = `Unsupported neuroimaging file type: ${fileName}`;
    } catch (err) {
        generationError = `Failed to generate Neuroglancer URL: ${err instanceof Error ? err.message : 'Unknown error'}`;
    }
    const error =
        generationError ?? (failedUrl && failedUrl === neuroglancerUrl ? 'Failed to load Neuroglancer viewer' : null);

    useEffect(() => {
        if (generationError) onError?.(generationError);
    }, [generationError, onError]);

    const handleIframeError = () => {
        setFailedUrl(neuroglancerUrl);
        onError?.('Failed to load Neuroglancer viewer');
    };

    const openInNewTab = () => {
        if (neuroglancerUrl) {
            window.open(neuroglancerUrl, '_blank');
        }
    };

    if (error) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    p: 2,
                }}
            >
                <Alert severity="error" sx={{ maxWidth: 400 }}>
                    {error}
                </Alert>
            </Box>
        );
    }

    return (
        <Box sx={{ position: 'relative', height: '100%', width: '100%' }}>
            {/* Controls overlay */}
            <Box
                sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    zIndex: 10,
                    display: 'flex',
                    gap: 1,
                }}
            >
                <Tooltip title="Open in new tab">
                    <IconButton
                        onClick={openInNewTab}
                        size="small"
                        sx={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 1)' },
                        }}
                    >
                        <OpenInNew fontSize="small" />
                    </IconButton>
                </Tooltip>
                <Tooltip title="Neuroglancer viewer - Use mouse wheel to zoom, drag to pan">
                    <IconButton
                        size="small"
                        sx={{
                            backgroundColor: 'rgba(255, 255, 255, 0.9)',
                            '&:hover': { backgroundColor: 'rgba(255, 255, 255, 1)' },
                        }}
                    >
                        <Info fontSize="small" />
                    </IconButton>
                </Tooltip>
            </Box>

            {/* Neuroglancer iframe */}
            <iframe
                ref={iframeRef}
                src={neuroglancerUrl ?? undefined}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    borderRadius: '4px',
                }}
                onError={handleIframeError}
                title={`Neuroglancer viewer for ${fileName}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
        </Box>
    );
};

export default NeuroglancerViewer;
