import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Checkbox, CircularProgress, Typography } from '@mui/material';
import { Niivue } from '@niivue/niivue';

interface NiiVueMeshSource {
    url: string;
    name: string;
    size?: number;
    rgba255?: [number, number, number, number];
}

interface NiiVueViewerProps {
    fileUrl: string;
    fileName: string;
    meshSources?: NiiVueMeshSource[];
    meshCollectionLabel?: string;
    width?: string | number;
    height?: string | number;
    hideSidebar?: boolean;
}

const EMPTY_MESH_SOURCES: NonNullable<NiiVueViewerProps['meshSources']> = [];
type LoadedMesh = Awaited<ReturnType<Niivue['addMeshFromUrl']>>;

function formatBytes(bytes?: number) {
    if (!bytes) return '';
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
    if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
}

const NiiVueViewer: React.FC<NiiVueViewerProps> = ({
    fileUrl,
    fileName,
    meshSources = EMPTY_MESH_SOURCES,
    meshCollectionLabel = 'Tracts',
    hideSidebar = false,
}) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const niivueRef = useRef<Niivue | null>(null);
    const loadedMeshesRef = useRef<Map<string, LoadedMesh>>(new Map());
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedMeshUrls, setSelectedMeshUrls] = useState<string[]>([]);
    const [loadingMeshUrls, setLoadingMeshUrls] = useState<string[]>([]);
    const [meshError, setMeshError] = useState<string | null>(null);
    const selectedMeshBytes = meshSources.reduce(
        (total, source) => total + (selectedMeshUrls.includes(source.url) ? source.size || 0 : 0),
        0
    );

    useEffect(() => {
        const canvas = canvasRef.current;
        const loadedMeshes = loadedMeshesRef.current;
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
                loadedMeshes.clear();

                // Attach to canvas
                await nv.attachToCanvas(canvas);

                if (fileUrl) {
                    try {
                        await nv.loadVolumes([
                            {
                                url: fileUrl,
                                name: fileName,
                            },
                        ]);
                    } catch (volErr) {
                        console.warn('NiiVue volume load warning:', volErr);
                    }
                }

                if (meshSources.length > 0) {
                    const firstMesh = meshSources[0];
                    setSelectedMeshUrls([firstMesh.url]);
                    setLoadingMeshUrls([firstMesh.url]);
                    try {
                        const loadedMesh = await nv.addMeshFromUrl({
                            url: firstMesh.url,
                            name: firstMesh.name,
                            rgba255: firstMesh.rgba255,
                        });
                        loadedMeshes.set(firstMesh.url, loadedMesh);
                    } catch (meshErr) {
                        console.warn('NiiVue initial mesh load warning:', meshErr);
                    } finally {
                        setLoadingMeshUrls([]);
                    }
                    nv.setSliceType(nv.sliceTypeMultiplanar);
                } else if (!fileUrl) {
                    setSelectedMeshUrls([]);
                }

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
                setSelectedMeshUrls([]);
                setLoadingMeshUrls([]);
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
                    loadedMeshes.clear();
                } catch (err) {
                    console.warn('Error during NiiVue cleanup:', err);
                }
            }
        };
    }, [fileUrl, fileName, meshSources]);

    const loadMesh = async (source: NiiVueMeshSource) => {
        const niivue = niivueRef.current;
        if (!niivue || loadedMeshesRef.current.has(source.url) || loadingMeshUrls.includes(source.url)) return;

        setMeshError(null);
        setSelectedMeshUrls((current) => (current.includes(source.url) ? current : [...current, source.url]));
        setLoadingMeshUrls((current) => [...current, source.url]);
        try {
            const loadedMesh = await niivue.addMeshFromUrl({
                url: source.url,
                name: source.name,
                rgba255: source.rgba255,
            });
            loadedMeshesRef.current.set(source.url, loadedMesh);
        } catch (err) {
            console.warn('NiiVue mesh loading warning:', err);
            setSelectedMeshUrls((current) => current.filter((url) => url !== source.url));
            setMeshError(`Failed to load ${source.name}`);
        } finally {
            setLoadingMeshUrls((current) => current.filter((url) => url !== source.url));
        }
    };

    const unloadMesh = (source: NiiVueMeshSource) => {
        const niivue = niivueRef.current;
        const loadedMesh = loadedMeshesRef.current.get(source.url);
        if (niivue && loadedMesh) niivue.removeMesh(loadedMesh);
        loadedMeshesRef.current.delete(source.url);
        setSelectedMeshUrls((current) => current.filter((url) => url !== source.url));
    };

    const clearMeshes = () => {
        meshSources.forEach(unloadMesh);
        setMeshError(null);
    };

    const loadAllMeshes = async () => {
        if (
            meshSources.length > 10 &&
            !window.confirm(
                `Load all ${meshSources.length} tracts? This may use a lot of memory and could make the page unresponsive.`
            )
        ) {
            return;
        }
        for (const source of meshSources) await loadMesh(source);
    };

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
                display: 'flex',
                boxSizing: 'border-box',
            }}
        >
            {!hideSidebar && meshSources.length > 0 && (
                <Box
                    component="aside"
                    sx={{
                        width: 260,
                        maxWidth: '42%',
                        flexShrink: 0,
                        overflowY: 'auto',
                        borderRight: '1px solid #cbd5e1',
                        backgroundColor: 'rgba(255,255,255,0.96)',
                        color: '#1e293b',
                        p: 1,
                    }}
                >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        {meshCollectionLabel}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.75, my: 0.75 }}>
                        <Button size="small" variant="outlined" onClick={loadAllMeshes}>
                            Select all
                        </Button>
                        <Button size="small" variant="outlined" onClick={clearMeshes}>
                            Clear all
                        </Button>
                    </Box>
                    <Typography variant="caption" sx={{ display: 'block', color: '#64748b', mb: 0.5 }}>
                        {selectedMeshUrls.length} / {meshSources.length} loaded
                        {selectedMeshBytes > 0 ? ` (~${formatBytes(selectedMeshBytes)})` : ''}
                    </Typography>
                    {meshError && (
                        <Typography variant="caption" sx={{ display: 'block', color: '#b91c1c', mb: 0.5 }}>
                            {meshError}
                        </Typography>
                    )}
                    {meshSources.map((source, index) => {
                        const isLoadingMesh = loadingMeshUrls.includes(source.url);
                        return (
                            <Box
                                component="label"
                                key={`${source.url}-${source.name}-${index}`}
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: 'auto 10px minmax(0, 1fr) auto',
                                    alignItems: 'center',
                                    gap: 0.75,
                                    minHeight: 28,
                                    cursor: isLoadingMesh ? 'wait' : 'pointer',
                                }}
                            >
                                <Checkbox
                                    size="small"
                                    disabled={isLoadingMesh}
                                    checked={selectedMeshUrls.includes(source.url)}
                                    onChange={(event) =>
                                        event.target.checked ? void loadMesh(source) : unloadMesh(source)
                                    }
                                    inputProps={{ 'aria-label': source.name }}
                                    sx={{ p: 0.25 }}
                                />
                                <Box
                                    aria-hidden="true"
                                    sx={{
                                        width: 10,
                                        height: 10,
                                        borderRadius: '2px',
                                        backgroundColor: source.rgba255
                                            ? `rgb(${source.rgba255.slice(0, 3).join(',')})`
                                            : '#64748b',
                                    }}
                                />
                                <Typography variant="caption" noWrap title={source.name}>
                                    {source.name}
                                </Typography>
                                <Typography variant="caption" sx={{ color: '#64748b' }}>
                                    {formatBytes(source.size)}
                                </Typography>
                            </Box>
                        );
                    })}
                </Box>
            )}

            <Box sx={{ position: 'relative', flex: 1, minWidth: 0, minHeight: 0 }}>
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
                            Loading neuroimaging data...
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
                                Failed to load neuroimaging data
                            </Typography>
                            <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                {error}
                            </Typography>
                        </Alert>
                    </Box>
                )}
            </Box>
        </Box>
    );
};

export default NiiVueViewer;
