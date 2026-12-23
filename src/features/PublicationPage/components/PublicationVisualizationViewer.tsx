import NiiVueViewer from '@/ui/NiiVue/NiiVueViewer';
import NeuroglancerViewer from '@/domains/project/NeuroglancerViewer';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { buildVisualizationDataUrl } from '@/domains/publication/Publication.helpers';
import { IPublicationGroupInteractiveVisualization } from '@/domains/publication/Publication.model';
import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import PrfViewer from './PrfViewer';
import NiiVueTractViewer from './NiiVueTractViewer';
import {
    filterMeshFiles,
    getListedFileName,
    resolvePublicationGroup,
    resolveVolumeFilename,
} from '../publicationVisualization.utils';

const messageSx: SxProps<Theme> = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '12px',
    width: '100%',
    height: '100%',
    minHeight: 260,
    padding: '24px',
    bgcolor: 'background.default',
};

const imageGridSx: SxProps<Theme> = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
    height: '100%',
    padding: '16px',
    overflow: 'auto',
    bgcolor: 'background.default',
};

const imageCardSx: SxProps<Theme> = {
    display: 'flex',
    flexDirection: 'column',
    alignSelf: 'start',
    overflow: 'hidden',
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '6px',
    bgcolor: 'background.paper',
    color: 'text.primary',
    textDecoration: 'none',
};

const imageSx: SxProps<Theme> = {
    display: 'block',
    width: '100%',
    aspectRatio: '4 / 3',
    objectFit: 'contain',
    background: '#0b0f14',
};

const imageNameSx: SxProps<Theme> = { padding: '10px 12px', fontSize: '0.82rem' };

interface PublicationVisualizationViewerProps {
    publicationId: string;
    groupRef: string;
    visualizationIndex: number;
}

const meshColors: Array<[number, number, number, number]> = [
    [59, 130, 246, 255],
    [239, 68, 68, 255],
    [16, 185, 129, 255],
    [245, 158, 11, 255],
    [139, 92, 246, 255],
    [236, 72, 153, 255],
];

function isMeshViewer(visualization: IPublicationGroupInteractiveVisualization) {
    return (
        visualization.viewer === 'tractview' ||
        visualization.viewer === 'surfaces' ||
        visualization.datatype === 'neuro/tcks' ||
        visualization.datatype === 'neuro/track/tck'
    );
}

function ViewerMessage({ children }: { children: string }) {
    return (
        <Box sx={messageSx}>
            <Alert severity="info">{children}</Alert>
        </Box>
    );
}

export default function PublicationVisualizationViewer({
    publicationId,
    groupRef,
    visualizationIndex,
}: PublicationVisualizationViewerProps) {
    const publicationQuery = useQuery(publicationQueries.detail(publicationId));
    const group = useMemo(
        () => resolvePublicationGroup(publicationQuery.data?.groups || [], groupRef),
        [groupRef, publicationQuery.data?.groups]
    );
    const visualization = group?.interactiveVisualizations?.[visualizationIndex];
    const needsFileList = !!visualization && isMeshViewer(visualization);
    const listQuery = useQuery({
        ...publicationQueries.visualizationFiles(publicationId, groupRef, visualizationIndex),
        enabled: needsFileList,
    });

    const volumeFilename = visualization ? resolveVolumeFilename(visualization) : undefined;
    const imageManifestFilename = visualization?.files?.manifest || 'images.json';
    const imageManifestQuery = useQuery({
        ...publicationQueries.visualizationImages(publicationId, groupRef, visualizationIndex, imageManifestFilename),
        enabled: visualization?.viewer === 'images',
    });

    const configuredZarrSource = visualization?.files?.url || visualization?.files?.zarr;
    const zarrPointerFilename = visualization?.files?.cloud_url || 'cloud_url';
    const zarrPointerQuery = useQuery({
        ...publicationQueries.visualizationZarrPointer(
            publicationId,
            groupRef,
            visualizationIndex,
            zarrPointerFilename
        ),
        enabled: visualization?.viewer === 'zarrview' && !configuredZarrSource,
    });

    const meshSources = useMemo(
        () =>
            filterMeshFiles(listQuery.data || []).map((file, index) => {
                const name = getListedFileName(file);
                // Tract direction colors come from NiiVue; only surfaces use the palette.
                const isTract =
                    visualization?.viewer === 'tractview' ||
                    visualization?.datatype === 'neuro/tcks' ||
                    visualization?.datatype === 'neuro/track/tck' ||
                    /\.(tck|trk|trx)$/i.test(name);
                return {
                    url: buildVisualizationDataUrl(publicationId, groupRef, visualizationIndex, name),
                    name: name.split('/').pop() || name,
                    size: file.size,
                    rgba255: isTract ? undefined : meshColors[index % meshColors.length],
                };
            }),
        [groupRef, listQuery.data, publicationId, visualizationIndex, visualization?.viewer, visualization?.datatype]
    );

    if (publicationQuery.isLoading) {
        return (
            <Box sx={messageSx}>
                <CircularProgress />
                <Typography>Loading visualization...</Typography>
            </Box>
        );
    }

    if (publicationQuery.isError || !publicationQuery.data) {
        return <ViewerMessage>Publication not found.</ViewerMessage>;
    }
    if (!group) return <ViewerMessage>Publication group not found.</ViewerMessage>;
    if (!visualization) return <ViewerMessage>Visualization not found.</ViewerMessage>;

    if (needsFileList) {
        if (listQuery.isLoading) {
            return (
                <Box sx={messageSx}>
                    <CircularProgress />
                    <Typography>Listing visualization files...</Typography>
                </Box>
            );
        }
        if (listQuery.isError) return <ViewerMessage>Unable to list the visualization files.</ViewerMessage>;
        if (meshSources.length === 0)
            return <ViewerMessage>No supported tract or surface files were found.</ViewerMessage>;

        if (visualization.viewer !== 'surfaces') {
            // Tracts open in brainlife's NiiVue tract viewer (brainlife.io/ui/niivue).
            return <NiiVueTractViewer datatype={visualization.datatype || 'neuro/tcks'} files={meshSources} />;
        }

        return (
            <NiiVueViewer
                fileUrl=""
                fileName={visualization.datatype || 'mesh data'}
                meshSources={meshSources}
                meshCollectionLabel={visualization.viewer === 'surfaces' ? 'Surfaces' : 'Tracts'}
            />
        );
    }

    if (visualization.viewer === 'images') {
        if (imageManifestQuery.isLoading) {
            return (
                <Box sx={messageSx}>
                    <CircularProgress />
                    <Typography>Loading images...</Typography>
                </Box>
            );
        }
        if (imageManifestQuery.isError) return <ViewerMessage>Unable to load the image manifest.</ViewerMessage>;

        return (
            <Box sx={imageGridSx}>
                {(imageManifestQuery.data || []).map((image, index) => {
                    if (!image.filename) return null;
                    const imageUrl = buildVisualizationDataUrl(
                        publicationId,
                        groupRef,
                        visualizationIndex,
                        image.filename
                    );
                    return (
                        <Box
                            component="a"
                            sx={imageCardSx}
                            href={imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            key={`${image.filename}-${index}`}
                        >
                            <Box
                                component="img"
                                sx={imageSx}
                                src={imageUrl}
                                alt={image.desc || image.name || `Visualization ${index + 1}`}
                            />
                            <Box component="span" sx={imageNameSx}>
                                {image.name || image.filename}
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        );
    }

    if (visualization.viewer === 'zarrview' || visualization.viewer === 'neuroglancer') {
        if (zarrPointerQuery.isLoading) {
            return (
                <Box sx={messageSx}>
                    <CircularProgress />
                    <Typography>Resolving Zarr source...</Typography>
                </Box>
            );
        }
        const source = configuredZarrSource || zarrPointerQuery.data || volumeFilename;
        if (!source) return <ViewerMessage>No Neuroglancer source is configured.</ViewerMessage>;
        const sourceUrl = /^https?:\/\//i.test(source)
            ? source
            : buildVisualizationDataUrl(publicationId, groupRef, visualizationIndex, source);
        const fileName = visualization.viewer === 'zarrview' ? `${source}.zarr` : source;
        return <NeuroglancerViewer fileUrl={sourceUrl} fileName={fileName} />;
    }

    if (visualization.viewer === 'prf') {
        return <PrfViewer dataBaseUrl={buildVisualizationDataUrl(publicationId, groupRef, visualizationIndex, '')} />;
    }

    if (['niivue', 'volumeviewer', 'papaya'].includes(visualization.viewer || '')) {
        if (!volumeFilename) return <ViewerMessage>No volume filename is configured for this datatype.</ViewerMessage>;
        return (
            <NiiVueViewer
                fileUrl={buildVisualizationDataUrl(publicationId, groupRef, visualizationIndex, volumeFilename)}
                fileName={volumeFilename}
            />
        );
    }

    return (
        <ViewerMessage>{`Viewer type "${visualization.viewer || 'unknown'}" is not supported in this app.`}</ViewerMessage>
    );
}

export function PublicationVisualizationRoute() {
    const { publicationId, groupRef, visualizationIndex } = useParams<{
        publicationId: string;
        groupRef: string;
        visualizationIndex: string;
    }>();
    const parsedVisualizationIndex = Number.parseInt(visualizationIndex || '', 10);

    if (!publicationId || !groupRef || Number.isNaN(parsedVisualizationIndex)) {
        return <ViewerMessage>Invalid visualization route.</ViewerMessage>;
    }

    return (
        <Box sx={{ width: '100%', height: '100vh', minHeight: 520, background: '#05070a' }}>
            <PublicationVisualizationViewer
                publicationId={publicationId}
                groupRef={groupRef}
                visualizationIndex={parsedVisualizationIndex}
            />
        </Box>
    );
}
