import { IPublicationDetailGroup } from '@/domains/publication/Publication.model';
import { Box } from '@mui/material';
import { ExternalLink, FileImage, Globe } from 'lucide-react';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import { getActivationKey, getViewerLinks, VizTabId } from './PublicationPagePub2.helpers';

interface PublicationPagePub2VisualizationsProps {
    currentGroup: IPublicationDetailGroup;
    activeGroupTab: number;
    activeVizTab: VizTabId;
    activatedViewerTabs: Record<string, boolean>;
    hasImageVisualizations: boolean;
    viewerLinks: ReturnType<typeof getViewerLinks>;
    onVizTabSelect: (tabId: VizTabId) => void;
    onViewerTabActivate: (activationKey: string) => void;
}

function PublicationPagePub2Visualizations({
    currentGroup,
    activeGroupTab,
    activeVizTab,
    activatedViewerTabs,
    hasImageVisualizations,
    viewerLinks,
    onVizTabSelect,
    onViewerTabActivate,
}: PublicationPagePub2VisualizationsProps) {
    return (
        <Box component="section" sx={hero.contentSectionSx}>
            <Box sx={hero.contentSectionHeaderSx}>
                <Box component="h3" sx={styles.sectionTitleSx}>
                    Visualizations
                </Box>
            </Box>

            <Box sx={styles.vizTabStripSx}>
                {hasImageVisualizations && (
                    <Box
                        component="button"
                        type="button"
                        sx={[styles.vizTabButtonSx, activeVizTab === 'images' && styles.selectedPillSx]}
                        onClick={() => onVizTabSelect('images')}
                    >
                        <FileImage size={14} />
                        Images
                    </Box>
                )}
                {viewerLinks.map((viewerLink) => {
                    const tabId = `viewer-${viewerLink.index}` as const;
                    return (
                        <Box
                            component="button"
                            key={`${viewerLink.title || 'viewer'}-${viewerLink.index}`}
                            type="button"
                            sx={[styles.vizTabButtonSx, activeVizTab === tabId && styles.selectedPillSx]}
                            onClick={() => {
                                onVizTabSelect(tabId);
                                onViewerTabActivate(getActivationKey(activeGroupTab, viewerLink.index));
                            }}
                        >
                            <Globe size={14} />
                            {viewerLink.title || `Vis ${viewerLink.index + 1}`}
                        </Box>
                    );
                })}
            </Box>

            {activeVizTab === 'images' && hasImageVisualizations && (
                <Box sx={styles.vizGridSx}>
                    {(currentGroup.visualizations || [])
                        .filter((visualization) => visualization.url)
                        .map((visualization, index) => (
                            <Box sx={styles.vizCardSx} key={`${visualization.url || 'viz'}-${index}`}>
                                <Box
                                    component="img"
                                    src={visualization.url}
                                    alt={visualization.caption || `Visualization ${index + 1}`}
                                    sx={styles.vizImageSx}
                                />
                                {!!visualization.caption && (
                                    <Box component="p" sx={styles.vizCaptionSx}>
                                        {visualization.caption}
                                    </Box>
                                )}
                            </Box>
                        ))}
                </Box>
            )}

            {viewerLinks.map((viewerLink) => {
                const tabId = `viewer-${viewerLink.index}` as const;
                const activationKey = getActivationKey(activeGroupTab, viewerLink.index);
                const isActive = activeVizTab === tabId;
                const isActivated = activatedViewerTabs[activationKey] === true || isActive;
                if (!isActivated) return null;

                return (
                    <Box
                        sx={[styles.viewerLinkPaneSx, !isActive && styles.viewerLinkPaneHiddenSx]}
                        key={`${viewerLink.url}-${viewerLink.index}`}
                    >
                        <Box
                            component="iframe"
                            src={viewerLink.url}
                            sx={styles.viewerLinkIframeSx}
                            title={viewerLink.title || `Viewer ${viewerLink.index + 1}`}
                            allowFullScreen
                            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                        />
                        <Box sx={styles.viewerLinkBarSx}>
                            <Box component="span" sx={styles.viewerLinkTitleSx}>
                                {viewerLink.title || `Viewer ${viewerLink.index + 1}`}
                            </Box>
                            <Box
                                component="a"
                                href={viewerLink.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                sx={styles.viewerLinkOpenSx}
                            >
                                <ExternalLink size={14} />
                                <span>Open in new tab</span>
                            </Box>
                        </Box>
                    </Box>
                );
            })}
        </Box>
    );
}

export default PublicationPagePub2Visualizations;
