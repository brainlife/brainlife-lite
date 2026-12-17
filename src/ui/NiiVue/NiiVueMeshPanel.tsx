import { Box, Button, Checkbox, Typography } from '@mui/material';
import { formatBytes, type NiiVueMeshSource } from './NiiVueViewer.helpers';

interface NiiVueMeshPanelProps {
    meshSources: NiiVueMeshSource[];
    meshCollectionLabel: string;
    selectedMeshUrls: string[];
    loadingMeshUrls: string[];
    selectedMeshBytes: number;
    meshError: string | null;
    onMeshLoad: (source: NiiVueMeshSource) => Promise<void>;
    onMeshUnload: (source: NiiVueMeshSource) => void;
    onClear: () => void;
    onAllLoad: () => Promise<void>;
}

const NiiVueMeshPanel: React.FC<NiiVueMeshPanelProps> = ({
    meshSources,
    meshCollectionLabel,
    selectedMeshUrls,
    loadingMeshUrls,
    selectedMeshBytes,
    meshError,
    onMeshLoad,
    onMeshUnload,
    onClear,
    onAllLoad,
}) => (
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
            <Button size="small" variant="outlined" onClick={() => void onAllLoad()}>
                Select all
            </Button>
            <Button size="small" variant="outlined" onClick={onClear}>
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
                        onChange={(event) => (event.target.checked ? void onMeshLoad(source) : onMeshUnload(source))}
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
);

export default NiiVueMeshPanel;
