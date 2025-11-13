import { useEffect, useRef, useState } from 'react';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';
import { Niivue } from '@niivue/niivue';

interface NiiVueViewerProps {
    fileUrl: string;
    fileName: string;
    width?: string | number;
    height?: string | number;
}

const NiiVueViewer: React.FC<NiiVueViewerProps> = ({ fileUrl, fileName }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const niivueRef = useRef<Niivue | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const initNiiVue = async () => {
            if (!canvas) return;

            try {
                setLoading(true);
                setError(null);

                // Get container dimensions and set explicit canvas size
                // Use a small timeout to ensure container is fully rendered
                await new Promise((resolve) => setTimeout(resolve, 10));

                const container = canvas.parentElement;
                if (container) {
                    const rect = container.getBoundingClientRect();

                    // Use 90% of container size to ensure it fits within bounds
                    const canvasWidth = Math.floor(rect.width * 0.9);
                    const canvasHeight = Math.floor(rect.height * 0.9);

                    canvas.width = canvasWidth;
                    canvas.height = canvasHeight;
                    canvas.style.width = `${canvasWidth}px`;
                    canvas.style.height = `${canvasHeight}px`;
                }

                // Create NiiVue instance
                const nv = new Niivue();
                niivueRef.current = nv;

                // Attach to canvas
                await nv.attachToCanvas(canvas);

                // Load the NIfTI volume
                await nv.loadVolumes([
                    {
                        url: fileUrl,
                        name: fileName,
                    },
                ]);

                // FORCE canvas size back to our desired dimensions after NiiVue changes it
                const containerElement = canvas.parentElement;
                if (containerElement) {
                    const rect = containerElement.getBoundingClientRect();
                    const canvasWidth = Math.floor(rect.width * 0.9);
                    const canvasHeight = Math.floor(rect.height * 0.9);

                    canvas.width = canvasWidth;
                    canvas.height = canvasHeight;
                    canvas.style.width = `${canvasWidth}px`;
                    canvas.style.height = `${canvasHeight}px`;

                    // Tell NiiVue to resize to our forced dimensions
                    if (nv.resizeListener) {
                        nv.resizeListener();
                    }
                }

                setLoading(false);
            } catch (err) {
                console.error('NiiVue initialization error:', err);
                setError(err instanceof Error ? err.message : 'Failed to load NIfTI file');
                setLoading(false);
            }
        };

        initNiiVue();

        // Cleanup function
        return () => {
            if (niivueRef.current && canvas) {
                try {
                    // Clean up NiiVue instance
                    niivueRef.current = null;
                } catch (err) {
                    console.warn('Error during NiiVue cleanup:', err);
                }
            }
        };
    }, [fileUrl, fileName]);

    // Handle canvas resize
    useEffect(() => {
        const handleResize = () => {
            const canvas = canvasRef.current;
            if (niivueRef.current && canvas) {
                try {
                    // Update canvas size to 90% of container
                    const container = canvas.parentElement;
                    if (container) {
                        const rect = container.getBoundingClientRect();
                        const canvasWidth = Math.floor(rect.width * 0.9);
                        const canvasHeight = Math.floor(rect.height * 0.9);

                        canvas.width = canvasWidth;
                        canvas.height = canvasHeight;
                        canvas.style.width = `${canvasWidth}px`;
                        canvas.style.height = `${canvasHeight}px`;
                    }

                    niivueRef.current.resizeListener();
                } catch (err) {
                    console.warn('Error during NiiVue resize:', err);
                }
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <Box
            sx={{
                width: '100%',
                height: '100%',
                minWidth: 0, // Allow shrinking below content size
                minHeight: 0, // Allow shrinking below content size
                maxWidth: '100%',
                maxHeight: '100%',
                position: 'relative',
                backgroundColor: '#000',
                borderRadius: 1,
                overflow: 'hidden',
                display: 'block',
                boxSizing: 'border-box',
            }}
        >
            <canvas
                ref={canvasRef}
                style={{
                    display: loading || error ? 'none' : 'block',
                    border: 'none',
                    outline: 'none',
                }}
            />

            {loading && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        color: 'white',
                        textAlign: 'center',
                    }}
                >
                    <CircularProgress size={40} sx={{ mb: 2, color: 'white' }} />
                    <Typography variant="body2" sx={{ color: 'white' }}>
                        Loading NIfTI file...
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', mt: 1 }}>
                        {fileName}
                    </Typography>
                </Box>
            )}

            {error && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: '50%',
                        left: '50%',
                        transform: 'translate(-50%, -50%)',
                        width: '80%',
                        maxWidth: 400,
                    }}
                >
                    <Alert severity="error" sx={{ textAlign: 'center' }}>
                        <Typography variant="body2" sx={{ mb: 1 }}>
                            Failed to load NIfTI file
                        </Typography>
                        <Typography variant="caption" sx={{ opacity: 0.8 }}>
                            {error}
                        </Typography>
                    </Alert>
                </Box>
            )}
        </Box>
    );
};

export default NiiVueViewer;
