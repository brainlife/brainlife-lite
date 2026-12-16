import { IProject } from '@/domains/project/Project.model';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Box, Typography } from '@mui/material';
import { usePublicationPagePub2 } from '../hooks/usePublicationPagePub2';
import * as hero from './PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import PublicationPageFooter from './PublicationPageFooter';
import PublicationPagePub2DatasetFiles from './PublicationPagePub2DatasetFiles';
import PublicationPagePub2Hero from './PublicationPagePub2Hero';
import {
    PublicationPagePub2InteractiveVisualizations,
    PublicationPagePub2LegacyReleases,
    PublicationPagePub2PipelinesAndAssets,
} from './PublicationPagePub2Extras';
import PublicationPagePub2Movies from './PublicationPagePub2Movies';
import PublicationPagePub2Overview from './PublicationPagePub2Overview';
import PublicationPagePub2Visualizations from './PublicationPagePub2Visualizations';

interface PublicationPagePub2Props {
    publication: IPublicationDetail | null | undefined;
    project: IProject | null | undefined;
    publicationId?: string;
    resolvedProjectId?: string;
}

function PublicationPagePub2({ publication, project, publicationId, resolvedProjectId }: PublicationPagePub2Props) {
    const page = usePublicationPagePub2(publication, resolvedProjectId);
    const { currentGroup, activeGroupTab } = page;

    return (
        <Box sx={{ ...hero.pageRootSx, fontFamily: (theme) => theme.typography.fontFamily }}>
            {!!publication?.removed && <Box sx={styles.removedAlertSx}>This publication has been removed</Box>}

            <PublicationPagePub2Hero
                publication={publication}
                publicationId={publicationId}
                heroBannerUrl={page.heroBannerUrl}
                isOwner={page.isOwner}
                publicationsListPath={page.publicationsListPath}
                canEdit={page.canEdit}
                date={page.date}
                groups={page.groups}
                activeGroupTab={activeGroupTab}
                onGroupTabSelect={page.setActiveGroupTab}
            />

            <Box sx={hero.contentSx}>
                <Box sx={hero.contentInnerSx}>
                    {!page.groups.length ? (
                        <Box sx={hero.contentSectionSx}>
                            <Typography color="text.secondary">
                                No groups have been added to this publication yet.
                            </Typography>
                        </Box>
                    ) : currentGroup ? (
                        <Box sx={hero.contentGroupSx}>
                            <PublicationPagePub2Overview
                                publication={publication}
                                currentGroup={currentGroup}
                                readmeExpanded={page.readmeExpanded}
                                onReadmeToggle={() => page.setReadmeExpanded((prev) => !prev)}
                            />

                            <PublicationPagePub2DatasetFiles
                                publicationId={publication?._id}
                                currentGroup={currentGroup}
                                activeGroupTab={activeGroupTab}
                                activeSubjectView={page.activeSubjectView}
                                hasSubjectPaths={page.hasSubjectPaths}
                                groupPaths={page.groupPaths}
                                subjectLabel={
                                    page.hasSubjectPaths
                                        ? page.currentSubject?.label || `Subject ${page.activeSubjectView + 1}`
                                        : undefined
                                }
                                usageNotesExpanded={page.usageNotesExpanded}
                                onSubjectSelect={page.setActiveSubjectView}
                                onUsageNotesToggle={() => page.setUsageNotesExpanded((prev) => !prev)}
                            />

                            {page.playlistVideos.length > 0 && (
                                <PublicationPagePub2Movies
                                    playlistVideos={page.playlistVideos}
                                    activeGroupTab={activeGroupTab}
                                    activePlaylistVideoIndex={page.activePlaylistVideoIndex}
                                    playlistVideoError={page.playlistVideoError}
                                    onPlaylistVideoSelect={(index) => {
                                        page.setActivePlaylistVideoIndex(index);
                                        page.setPlaylistVideoError(false);
                                    }}
                                    onPlaylistVideoError={() => page.setPlaylistVideoError(true)}
                                />
                            )}

                            {page.hasVizContent && (
                                <PublicationPagePub2Visualizations
                                    currentGroup={currentGroup}
                                    activeGroupTab={activeGroupTab}
                                    activeVizTab={page.activeVizTab}
                                    activatedViewerTabs={page.activatedViewerTabs}
                                    hasImageVisualizations={page.hasImageVisualizations}
                                    viewerLinks={page.viewerLinks}
                                    onVizTabSelect={page.setActiveVizTab}
                                    onViewerTabActivate={(activationKey) =>
                                        page.setActivatedViewerTabs((prev) => ({ ...prev, [activationKey]: true }))
                                    }
                                />
                            )}

                            {page.hasInteractiveVisualizations && (
                                <PublicationPagePub2InteractiveVisualizations
                                    publicationId={publication?._id}
                                    currentGroup={currentGroup}
                                    activeGroupTab={activeGroupTab}
                                    ivizActivated={page.ivizActivated}
                                    onViewerActivate={(activationKey) =>
                                        page.setIvizActivated((prev) => ({ ...prev, [activationKey]: true }))
                                    }
                                />
                            )}

                            <PublicationPagePub2PipelinesAndAssets currentGroup={currentGroup} />
                            <PublicationPagePub2LegacyReleases releases={publication?.releases} />
                        </Box>
                    ) : null}
                </Box>
            </Box>
            <PublicationPageFooter
                key={publication?._id}
                publication={publication}
                project={project}
                apaCitation={page.apaCitation}
                hasGroupReadme={!!currentGroup?.readme}
                onCopyCitation={page.handleCopyCitation}
            />
        </Box>
    );
}

export default PublicationPagePub2;
