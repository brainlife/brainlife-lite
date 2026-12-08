import { attachCsdOverlay } from './csd-overlay';
import { createMeshLoader } from './mesh-loader';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Checkbox, CircularProgress, Typography } from '@mui/material';
import { loadOmeZarrVolumes, NiiVue, SHOW_RENDER, SLICE_TYPE, type NVMesh } from '@niivue/niivue';
import { repairTckOffsets } from './niivueTracts';

interface NiiVueMeshSource {
    url: string;
    name: string;
    size?: number;
    rgba255?: [number, number, number, number];
}

interface NiiVueViewerProps {
    fileUrl: string;
    fileName: string;
    isMask?: boolean;
    isCsd?: boolean;
    isOmeZarr?: boolean;
    meshSources?: NiiVueMeshSource[];
    meshCollectionLabel?: string;
    width?: string | number;
    height?: string | number;
}

const EMPTY_MESH_SOURCES: NonNullable<NiiVueViewerProps['meshSources']> = [];
// addMesh now returns the viewer, and removal takes the mesh's current index.
async function addTract(nv: NiiVue, source: NiiVueMeshSource): Promise<NVMesh> {
    await nv.addMesh({
        url: source.url,
        name: source.name,
        tractOptions: {
            fiberRadius: 0.1,
            fiberSides: 3,
            ...(source.rgba255 ? { colorBy: 'fixed', fixedColor: source.rgba255 } : {}),
        },
    });
    const mesh = nv.meshes.find((item) => item.url === source.url);
    // rc.16 logs some mesh fetch errors without rejecting addMesh.
    if (!mesh) throw new Error(`Failed to load ${source.name}`);
    await repairTckOffsets(nv, mesh);
    return mesh;
}

function formatBytes(bytes?: number) {
    if (!bytes) return '';
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
    if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
}

const NiiVueViewer: React.FC<NiiVueViewerProps> = ({
    fileUrl,
    fileName,
    isMask = false,
    isCsd = false,
    isOmeZarr = false,
    meshSources: inputMeshSources = EMPTY_MESH_SOURCES,
    meshCollectionLabel = 'Tracts',
}) => {
    const meshSources = useMemo(() => {
        const tracts = inputMeshSources.filter(
            (source) => /\.(tck|trk|trx)$/i.test(source.name) || meshCollectionLabel === 'Tracts'
        );
        return inputMeshSources.map((source) => {
            const index = tracts.indexOf(source);
            if (index < 0) return source;
            const hue = (index * 137.508 * Math.PI) / 180;
            const color = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((phase) =>
                Math.round(145 + 100 * Math.cos(hue + phase))
            );
            return {
                ...source,
                rgba255:
                    tracts.length > 1
                        ? source.rgba255 || ([...color, 255] as [number, number, number, number])
                        : undefined,
            };
        });
    }, [inputMeshSources, meshCollectionLabel]);
    const [viewMode, setViewMode] = useState('3d');
    const viewModeRef = useRef(viewMode);
    const csdControlsRef = useRef<HTMLDivElement>(null);
    const canvasHostRef = useRef<HTMLDivElement>(null);
    const requestedMeshes = useRef(new Set<string>());
    const inflightMeshes = useRef(new Set<string>());
    const niivueRef = useRef<NiiVue | null>(null);
    const pendingLoads = useRef(new Set<Promise<unknown>>());
    const loadedMeshesRef = useRef<Map<string, NVMesh>>(new Map());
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
        const host = canvasHostRef.current;
        if (!host) return;
        // Each effect owns its canvas, so a late cleanup cannot release the
        // WebGL context of a newer viewer (including React StrictMode mounts).
        const canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        host.appendChild(canvas);
        const pending = new Set<Promise<unknown>>();
        pendingLoads.current = pending;
        requestedMeshes.current = new Set();
        inflightMeshes.current = new Set();
        let cancelled = false;
        const nv = new NiiVue({
            backend: 'webgl2',
            volumeIsNearestInterpolation: isMask,
            sliceType: viewModeRef.current === '3d' ? SLICE_TYPE.RENDER : SLICE_TYPE.MULTIPLANAR,
            showRender: viewModeRef.current === 'slices' ? SHOW_RENDER.NEVER : SHOW_RENDER.ALWAYS,
        });
        const csdLoader = createMeshLoader(nv);
        let csdOverlay: ReturnType<typeof attachCsdOverlay> | undefined;
        niivueRef.current = nv;
        const loadedMeshes = new Map<string, NVMesh>();
        loadedMeshesRef.current = loadedMeshes;
        setLoading(true);
        setError(null);
        setMeshError(null);
        setSelectedMeshUrls([]);
        setLoadingMeshUrls([]);

        const initialize = async () => {
            try {
                await nv.attachToCanvas(canvas);
                if (cancelled) return;
                if (meshSources.length > 0) {
                    const source = meshSources[0];
                    requestedMeshes.current.add(source.url);
                    setSelectedMeshUrls([source.url]);
                    setLoadingMeshUrls([source.url]);
                    const mesh = await addTract(nv, source);
                    if (cancelled) return;
                    if (requestedMeshes.current.has(source.url)) loadedMeshes.set(source.url, mesh);
                    else await nv.removeMesh(nv.meshes.indexOf(mesh));
                } else {
                    // Load one channel at a resolution bounded to 32 MiB decoded,
                    // rather than attempting a potentially terabyte-scale level zero.
                    const volumes = isOmeZarr
                        ? await loadOmeZarrVolumes(fileUrl, { channels: [0], levelBudgetBytes: 32 * 1024 * 1024 })
                        : [{ url: fileUrl, name: fileName }];
                    if (cancelled) return;
                    await nv.loadVolumes(volumes);
                    if (!cancelled && isCsd && csdControlsRef.current) {
                        csdOverlay = attachCsdOverlay(nv, csdLoader, nv.volumes[0], csdControlsRef.current);
                    }
                }
                if (!cancelled) nv.resize();
            } catch (err) {
                if (cancelled) return;
                console.error('NiiVue initialization error:', err);
                setError(err instanceof Error ? err.message : 'Failed to load image');
                setSelectedMeshUrls([]);
            } finally {
                if (!cancelled) {
                    setLoadingMeshUrls([]);
                    setLoading(false);
                }
            }
        };
        const initialized = initialize();
        return () => {
            cancelled = true;
            canvas.remove();
            niivueRef.current = null;
            loadedMeshes.clear();
            // Finish any attach/load before releasing its GPU resources.
            void Promise.allSettled([initialized, ...pending]).then(async () => {
                await csdOverlay?.dispose();
                await csdLoader.settled();
                nv.destroy();
            });
        };
    }, [fileUrl, fileName, isMask, isCsd, isOmeZarr, meshSources]);

    const changeView = (mode: string) => {
        setViewMode(mode);
        viewModeRef.current = mode;
        const nv = niivueRef.current;
        if (!nv) return;
        nv.showRender = mode === 'slices' ? SHOW_RENDER.NEVER : SHOW_RENDER.ALWAYS;
        nv.sliceType = mode === '3d' ? SLICE_TYPE.RENDER : SLICE_TYPE.MULTIPLANAR;
        nv.resize();
    };

    const loadMesh = async (source: NiiVueMeshSource) => {
        const niivue = niivueRef.current;
        if (!niivue || loadedMeshesRef.current.has(source.url) || inflightMeshes.current.has(source.url) || loading)
            return;

        requestedMeshes.current.add(source.url);
        inflightMeshes.current.add(source.url);
        setMeshError(null);
        setSelectedMeshUrls((current) => (current.includes(source.url) ? current : [...current, source.url]));
        setLoadingMeshUrls((current) => [...current, source.url]);
        try {
            const operation = addTract(niivue, source);
            const pending = pendingLoads.current;
            pending.add(operation);
            let loadedMesh: NVMesh;
            try {
                loadedMesh = await operation;
            } finally {
                pending.delete(operation);
            }
            if (niivueRef.current !== niivue) return;
            if (requestedMeshes.current.has(source.url)) loadedMeshesRef.current.set(source.url, loadedMesh);
            else await niivue.removeMesh(niivue.meshes.indexOf(loadedMesh));
        } catch (err) {
            if (niivueRef.current !== niivue) return;
            requestedMeshes.current.delete(source.url);
            console.error('NiiVue mesh loading error:', err);
            setSelectedMeshUrls((current) => current.filter((url) => url !== source.url));
            setMeshError(`Failed to load ${source.name}`);
        } finally {
            if (niivueRef.current === niivue) {
                inflightMeshes.current.delete(source.url);
                setLoadingMeshUrls((current) => current.filter((url) => url !== source.url));
            }
        }
    };

    const unloadMesh = (source: NiiVueMeshSource) => {
        requestedMeshes.current.delete(source.url);
        const niivue = niivueRef.current;
        const loadedMesh = loadedMeshesRef.current.get(source.url);
        if (niivue && loadedMesh) {
            const index = niivue.meshes.indexOf(loadedMesh);
            if (index >= 0) void niivue.removeMesh(index).catch((err) => setMeshError(String(err)));
        }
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
        const viewer = niivueRef.current;
        for (const source of meshSources) {
            if (niivueRef.current !== viewer) break;
            await loadMesh(source);
        }
    };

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
            {meshSources.length > 0 && (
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
                        <Button size="small" variant="outlined" onClick={() => void loadAllMeshes()}>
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
                    {meshSources.map((source) => {
                        const isLoadingMesh = loadingMeshUrls.includes(source.url);
                        return (
                            <Box
                                component="label"
                                key={source.url}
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
                <Box
                    sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        zIndex: 1,
                        background: 'white',
                        color: '#1e293b',
                        borderRadius: 1,
                        p: 0.75,
                    }}
                >
                    {isCsd && <div ref={csdControlsRef} />}
                    {isOmeZarr && (
                        <div style={{ fontSize: 12 }}>OME-Zarr · Channel 1 · Automatic resolution (32 MiB target)</div>
                    )}
                    View{' '}
                    <select aria-label="View" value={viewMode} onChange={(event) => changeView(event.target.value)}>
                        <option value="3d">3D only</option>
                        <option value="combined">Slices + 3D</option>
                        <option value="slices">Slices only</option>
                    </select>
                </Box>
                <div
                    ref={canvasHostRef}
                    style={{
                        display: 'block',
                        visibility: loading || error ? 'hidden' : 'visible',
                        width: '100%',
                        height: '100%',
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
