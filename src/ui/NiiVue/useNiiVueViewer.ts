import { useEffect, useMemo, useRef, useState } from 'react';
import { loadOmeZarrVolumes, NiiVue, SHOW_RENDER, SLICE_TYPE, type NVMesh } from '@niivue/niivue';
import { attachCsdOverlay } from './csd-overlay';
import { createMeshLoader } from './mesh-loader';
import { repairTckOffsets } from './niivueTracts';
import { assignTractColors, type NiiVueMeshSource } from './NiiVueViewer.helpers';

interface UseNiiVueViewerParams {
    fileUrl: string;
    fileName: string;
    isMask: boolean;
    isCsd: boolean;
    isOmeZarr: boolean;
    inputMeshSources: NiiVueMeshSource[];
    meshCollectionLabel: string;
}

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

export function useNiiVueViewer({
    fileUrl,
    fileName,
    isMask,
    isCsd,
    isOmeZarr,
    inputMeshSources,
    meshCollectionLabel,
}: UseNiiVueViewerParams) {
    const meshSources = useMemo(
        () => assignTractColors(inputMeshSources, meshCollectionLabel),
        [inputMeshSources, meshCollectionLabel]
    );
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

    const handleViewChange = (mode: string) => {
        setViewMode(mode);
        viewModeRef.current = mode;
        const nv = niivueRef.current;
        if (!nv) return;
        nv.showRender = mode === 'slices' ? SHOW_RENDER.NEVER : SHOW_RENDER.ALWAYS;
        nv.sliceType = mode === '3d' ? SLICE_TYPE.RENDER : SLICE_TYPE.MULTIPLANAR;
        nv.resize();
    };

    const handleMeshLoad = async (source: NiiVueMeshSource) => {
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

    const handleMeshUnload = (source: NiiVueMeshSource) => {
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

    const handleMeshesClear = () => {
        meshSources.forEach(handleMeshUnload);
        setMeshError(null);
    };

    const handleAllMeshesLoad = async () => {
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
            await handleMeshLoad(source);
        }
    };

    return {
        meshSources,
        viewMode,
        csdControlsRef,
        canvasHostRef,
        loading,
        error,
        selectedMeshUrls,
        loadingMeshUrls,
        meshError,
        selectedMeshBytes,
        handleViewChange,
        handleMeshLoad,
        handleMeshUnload,
        handleMeshesClear,
        handleAllMeshesLoad,
    };
}
