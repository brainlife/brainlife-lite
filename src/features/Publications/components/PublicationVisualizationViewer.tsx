import axiosInstance from '@/axios.config';
import NiiVueViewer from '@/features/ProjectDataS3/components/NiiVueViewer';
import NeuroglancerViewer from '@/features/ProjectDataS3/components/NeuroglancerViewer';
import { publicationQueries } from '@/domains/publication/publicationQueries';
import { IPublicationGroupInteractiveVisualization } from '@/domains/publication/Publication.model';
import { Alert, Box, CircularProgress, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import PrfViewer from './PrfViewer';
import {
    buildVisualizationDataUrl,
    buildVisualizationListUrl,
    filterMeshFiles,
    getListedFileName,
    IPublicationVisualizationFile,
    resolvePublicationGroup,
    resolveVolumeFilename,
} from '../publicationVisualization.utils';
import './PublicationVisualizationViewer.css';

interface PublicationVisualizationViewerProps {
    publicationId: string;
    groupRef: string;
    visualizationIndex: number;
}

interface IImageManifest {
    images?: Array<{
        filename?: string;
        name?: string;
        desc?: string;
    }>;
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
        <Box className="publication-viewer-message">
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
        queryKey: ['publication-visualization-files', publicationId, groupRef, visualizationIndex],
        queryFn: async () => {
            const response = await axiosInstance.get<{ files?: IPublicationVisualizationFile[] }>(
                buildVisualizationListUrl(publicationId, groupRef, visualizationIndex)
            );
            return response.data.files || [];
        },
        enabled: needsFileList,
    });

    const volumeFilename = visualization ? resolveVolumeFilename(visualization) : undefined;
    const imageManifestFilename = visualization?.files?.manifest || 'images.json';
    const imageManifestQuery = useQuery({
        queryKey: ['publication-visualization-images', publicationId, groupRef, visualizationIndex],
        queryFn: async () => {
            const response = await axiosInstance.get<IImageManifest>(
                buildVisualizationDataUrl(publicationId, groupRef, visualizationIndex, imageManifestFilename)
            );
            return response.data.images || [];
        },
        enabled: visualization?.viewer === 'images',
    });

    const configuredZarrSource = visualization?.files?.url || visualization?.files?.zarr;
    const zarrPointerFilename = visualization?.files?.cloud_url || 'cloud_url';
    const zarrPointerQuery = useQuery({
        queryKey: ['publication-visualization-zarr', publicationId, groupRef, visualizationIndex, zarrPointerFilename],
        queryFn: async () => {
            const response = await axiosInstance.get<string>(
                buildVisualizationDataUrl(publicationId, groupRef, visualizationIndex, zarrPointerFilename),
                { responseType: 'text' }
            );
            return response.data.trim();
        },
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
            <Box className="publication-viewer-loading">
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
                <Box className="publication-viewer-loading">
                    <CircularProgress />
                    <Typography>Listing visualization files...</Typography>
                </Box>
            );
        }
        if (listQuery.isError) return <ViewerMessage>Unable to list the visualization files.</ViewerMessage>;
        if (meshSources.length === 0)
            return <ViewerMessage>No supported tract or surface files were found.</ViewerMessage>;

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
                <Box className="publication-viewer-loading">
                    <CircularProgress />
                    <Typography>Loading images...</Typography>
                </Box>
            );
        }
        if (imageManifestQuery.isError) return <ViewerMessage>Unable to load the image manifest.</ViewerMessage>;

        return (
            <div className="publication-viewer-images">
                {(imageManifestQuery.data || []).map((image, index) => {
                    if (!image.filename) return null;
                    const imageUrl = buildVisualizationDataUrl(
                        publicationId,
                        groupRef,
                        visualizationIndex,
                        image.filename
                    );
                    return (
                        <a href={imageUrl} target="_blank" rel="noopener noreferrer" key={`${image.filename}-${index}`}>
                            <img src={imageUrl} alt={image.desc || image.name || `Visualization ${index + 1}`} />
                            <span>{image.name || image.filename}</span>
                        </a>
                    );
                })}
            </div>
        );
    }

    if (visualization.viewer === 'zarrview' || visualization.viewer === 'neuroglancer') {
        if (zarrPointerQuery.isLoading) {
            return (
                <Box className="publication-viewer-loading">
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
        <div className="publication-viewer-route">
            <PublicationVisualizationViewer
                publicationId={publicationId}
                groupRef={groupRef}
                visualizationIndex={parsedVisualizationIndex}
            />
        </div>
    );
}
