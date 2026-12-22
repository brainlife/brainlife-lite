import { IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import { Expand } from 'lucide-react';
import PublicationVisualizationViewer from '@/features/PublicationPage/components/PublicationVisualizationViewer';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import { getActivationKey, isViewerActivated } from './PublicationPagePub2.helpers';

interface InteractiveVisualizationsProps {
    publicationId: string | undefined;
    currentGroup: IPublicationDetailGroup;
    activeGroupTab: number;
    ivizActivated: Record<string, boolean>;
    onViewerActivate: (activationKey: string) => void;
}

function PublicationPagePub2InteractiveVisualizations({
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
                    const activationKey = getActivationKey(activeGroupTab, index);
                    const isActivated = isViewerActivated(visualization, ivizActivated[activationKey] === true);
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

export default PublicationPagePub2InteractiveVisualizations;
