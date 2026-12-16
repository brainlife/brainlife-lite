import { IPublicationDetail, IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import { Expand, ExternalLink } from 'lucide-react';
import PublicationPageRelease from '@features/Publications/components/PublicationPageRelease';
import PublicationVisualizationViewer from '@features/Publications/components/PublicationVisualizationViewer';
import * as hero from './PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import { isViewerLoadedOnPageOpen } from './PublicationPagePub2.helpers';
import PublicationPipelineAppCard from './PublicationPipelineAppCard';

interface InteractiveVisualizationsProps {
    publicationId: string | undefined;
    currentGroup: IPublicationDetailGroup;
    activeGroupTab: number;
    ivizActivated: Record<string, boolean>;
    onViewerActivate: (activationKey: string) => void;
}

export function PublicationPagePub2InteractiveVisualizations({
    publicationId,
    currentGroup,
    activeGroupTab,
    ivizActivated,
    onViewerActivate,
}: InteractiveVisualizationsProps) {
    return (
        <Box component="section" sx={hero.contentSectionSx}>
            <Box sx={hero.contentSectionHeaderSx}>
                <Box component="h3" sx={styles.sectionTitleSx}>
                    Interactive Visualizations
                </Box>
            </Box>
            <Box sx={styles.ivizGallerySx}>
                {(currentGroup.interactiveVisualizations || []).map((visualization, index) => {
                    if (!visualization.viewer) return null;
                    const activationKey = `${activeGroupTab}-${index}`;
                    const isActivated = isViewerLoadedOnPageOpen(visualization, ivizActivated[activationKey] === true);
                    const groupRef = currentGroup._id || String(activeGroupTab);
                    const viewerHref = `/pub-view/${encodeURIComponent(publicationId || '')}/${encodeURIComponent(
                        groupRef
                    )}/${index}`;

                    return (
                        <Box sx={styles.ivizCardSx} key={`${viewerHref}-${index}`}>
                            <Box sx={styles.ivizCardHeaderSx}>
                                {!!visualization.viewer && (
                                    <Box component="span" sx={styles.ivizBadgeSx}>
                                        {visualization.viewer}
                                    </Box>
                                )}
                                {!!visualization.datatype && (
                                    <Box component="span" sx={styles.ivizDatatypeSx}>
                                        {visualization.datatype}
                                    </Box>
                                )}
                                <Box
                                    component="a"
                                    sx={styles.ivizFullscreenLinkSx}
                                    href={viewerHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title="Open in full screen"
                                >
                                    <Expand size={14} />
                                </Box>
                            </Box>

                            {!isActivated ? (
                                <Box
                                    sx={styles.ivizThumbnailSx}
                                    style={
                                        visualization.thumbnail
                                            ? { backgroundImage: `url(${visualization.thumbnail})` }
                                            : undefined
                                    }
                                    onClick={() => onViewerActivate(activationKey)}
                                    title="Click to load viewer"
                                >
                                    <Box
                                        sx={[
                                            styles.ivizThumbnailOverlaySx,
                                            !!visualization.thumbnail && styles.ivizThumbnailOverlayWithImageSx,
                                        ]}
                                    >
                                        <Box component="span" sx={styles.ivizThumbnailLabelSx}>
                                            Click to load viewer
                                        </Box>
                                    </Box>
                                </Box>
                            ) : (
                                <Box sx={styles.ivizFrameSx}>
                                    <PublicationVisualizationViewer
                                        publicationId={publicationId || ''}
                                        groupRef={groupRef}
                                        visualizationIndex={index}
                                    />
                                </Box>
                            )}

                            {!!visualization.caption && (
                                <Box component="p" sx={styles.ivizCaptionSx}>
                                    {visualization.caption}
                                </Box>
                            )}
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}

export function PublicationPagePub2PipelinesAndAssets({ currentGroup }: { currentGroup: IPublicationDetailGroup }) {
    return (
        <>
            {!!currentGroup.apps?.length && (
                <Box component="section" sx={hero.contentSectionSx}>
                    <Box sx={hero.contentSectionHeaderSx}>
                        <Box component="h3" sx={styles.sectionTitleSx}>
                            Dataset Pipelines
                        </Box>
                    </Box>
                    <Box sx={styles.pipelineAppsGridSx}>
                        {currentGroup.apps.map((app, index) => {
                            if (!app || typeof app === 'string') return null;
                            return <PublicationPipelineAppCard key={`${app._id}-${index}`} app={app} />;
                        })}
                    </Box>
                </Box>
            )}

            {!!currentGroup.resources?.length && (
                <Box component="section" sx={hero.contentSectionSx}>
                    <Box sx={hero.contentSectionHeaderSx}>
                        <Box component="h3" sx={styles.sectionTitleSx}>
                            Assets
                        </Box>
                    </Box>
                    <Box component="ul" sx={styles.resourcesListSx}>
                        {currentGroup.resources.map((resource, index) => (
                            <li key={`${resource.label || 'resource'}-${index}`}>
                                <Box
                                    component="a"
                                    sx={styles.resourceLinkSx}
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <ExternalLink size={14} />
                                    {resource.label || resource.url || `Asset ${index + 1}`}
                                </Box>
                            </li>
                        ))}
                    </Box>
                </Box>
            )}
        </>
    );
}

export function PublicationPagePub2LegacyReleases({ releases }: { releases: IPublicationDetail['releases'] }) {
    if (!releases?.length) return null;
    return (
        <Box component="section" sx={hero.contentSectionSx}>
            <Box sx={hero.contentSectionHeaderSx}>
                <Box component="h3" sx={styles.sectionTitleSx}>
                    Legacy Releases
                </Box>
            </Box>
            <Box>
                {releases.map((release) => (
                    <PublicationPageRelease key={release._id} {...release} />
                ))}
            </Box>
        </Box>
    );
}
