import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import NiiVueMeshPanel from './NiiVueMeshPanel';
import { type NiiVueMeshSource } from './NiiVueViewer.helpers';
import { useNiiVueViewer } from './useNiiVueViewer';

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

const NiiVueViewer: React.FC<NiiVueViewerProps> = ({
    fileUrl,
    fileName,
    isMask = false,
    isCsd = false,
    isOmeZarr = false,
    meshSources: inputMeshSources = EMPTY_MESH_SOURCES,
    meshCollectionLabel = 'Tracts',
}) => {
    const {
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
    } = useNiiVueViewer({ fileUrl, fileName, isMask, isCsd, isOmeZarr, inputMeshSources, meshCollectionLabel });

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
                <NiiVueMeshPanel
                    meshSources={meshSources}
                    meshCollectionLabel={meshCollectionLabel}
                    selectedMeshUrls={selectedMeshUrls}
                    loadingMeshUrls={loadingMeshUrls}
                    selectedMeshBytes={selectedMeshBytes}
                    meshError={meshError}
                    onMeshLoad={handleMeshLoad}
                    onMeshUnload={handleMeshUnload}
                    onClear={handleMeshesClear}
                    onAllLoad={handleAllMeshesLoad}
                />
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
                    <select
                        aria-label="View"
                        value={viewMode}
                        onChange={(event) => handleViewChange(event.target.value)}
                    >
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
