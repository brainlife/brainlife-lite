import { useEffect, useRef, useState } from 'react';
import { Box, CircularProgress, Alert, IconButton, Tooltip } from '@mui/material';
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
    const [neuroglancerUrl, setNeuroglancerUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        const generateUrl = () => {
            setIsLoading(true);
            setError(null);

            try {
                // Determine if this is a NIfTI or Zarr file and generate appropriate URL
                const url = generateNeuroglancerUrl(fileUrl, fileName, options);

                if (!url) {
                    const errorMsg = `Unsupported neuroimaging file type: ${fileName}`;
                    setError(errorMsg);
                    onError?.(errorMsg);
                    setIsLoading(false);
                    return;
                }

                setNeuroglancerUrl(url);
                setIsLoading(false);
            } catch (err) {
                const errorMsg = `Failed to generate Neuroglancer URL: ${err instanceof Error ? err.message : 'Unknown error'}`;
                setError(errorMsg);
                onError?.(errorMsg);
                setIsLoading(false);
            }
        };

        generateUrl();
    }, [fileUrl, fileName, options, onError]);

    const handleIframeLoad = () => {
        setIsLoading(false);
    };

    const handleIframeError = () => {
        const errorMsg = 'Failed to load Neuroglancer viewer';
        setError(errorMsg);
        onError?.(errorMsg);
        setIsLoading(false);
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

    if (isLoading || !neuroglancerUrl) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    flexDirection: 'column',
                    gap: 2,
                }}
            >
                <CircularProgress />
                <Box sx={{ textAlign: 'center', color: 'text.secondary' }}>Loading Neuroglancer viewer...</Box>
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
                src={neuroglancerUrl}
                style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    borderRadius: '4px',
                }}
                onLoad={handleIframeLoad}
                onError={handleIframeError}
                title={`Neuroglancer viewer for ${fileName}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
        </Box>
    );
};

export default NeuroglancerViewer;
