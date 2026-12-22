import { IProject } from '@/domains/project/Project.model';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import { Box, Typography } from '@mui/material';
import { usePublicationPagePub2 } from './usePublicationPagePub2';
import * as hero from '@/features/PublicationPage/components/PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import PublicationPageFooter from '@/features/PublicationPage/components/PublicationPageFooter';
import PublicationPagePub2DatasetFiles from './PublicationPagePub2DatasetFiles';
import PublicationPagePub2Hero from './PublicationPagePub2Hero';
import PublicationPagePub2InteractiveVisualizations from './PublicationPagePub2InteractiveVisualizations';
import PublicationPagePub2LegacyReleases from './PublicationPagePub2LegacyReleases';
import PublicationPagePub2PipelinesAndAssets from './PublicationPagePub2PipelinesAndAssets';
import PublicationPagePub2Movies from './PublicationPagePub2Movies';
import PublicationPagePub2Overview from './PublicationPagePub2Overview';
import PublicationPagePub2Visualizations from './PublicationPagePub2Visualizations';

interface PublicationPagePub2Props {
    publication: IPublicationDetail | null | undefined;
    project: IProject | null | undefined;
    publicationId?: string;
    resolvedProjectId?: string;
}

function NoGroupsNotice({ groupCount }: { groupCount: number }) {
    if (groupCount > 0) return null;
    return (
        <Box sx={hero.contentSectionSx}>
            <Typography color="text.secondary">No groups have been added to this publication yet.</Typography>
        </Box>
    );
}

function PublicationPagePub2({ publication, project, publicationId, resolvedProjectId }: PublicationPagePub2Props) {
    const publicationPage = usePublicationPagePub2(publication, resolvedProjectId);
    const { currentGroup, activeGroupTab } = publicationPage;

    return (
        <Box sx={{ ...hero.pageRootSx, fontFamily: (theme) => theme.typography.fontFamily }}>
            {!!publication?.removed && <Box sx={styles.removedAlertSx}>This publication has been removed</Box>}

            <PublicationPagePub2Hero
                publication={publication}
                publicationId={publicationId}
                heroBannerUrl={publicationPage.heroBannerUrl}
                isOwner={publicationPage.isOwner}
                publicationsListPath={publicationPage.publicationsListPath}
                canEdit={publicationPage.canEdit}
                formattedCreateDate={publicationPage.formattedCreateDate}
                groups={publicationPage.groups}
                activeGroupTab={activeGroupTab}
                onGroupTabSelect={publicationPage.handleGroupTabSelect}
            />

            <Box sx={hero.contentSx}>
                <Box sx={hero.contentInnerSx}>
                    {currentGroup ? (
                        <Box sx={hero.contentGroupSx}>
                            <PublicationPagePub2Overview
                                publication={publication}
                                currentGroup={currentGroup}
                                readmeExpanded={publicationPage.readmeExpanded}
                                onReadmeToggle={publicationPage.handleReadmeToggle}
                            />

                            <PublicationPagePub2DatasetFiles
                                publicationId={publication?._id}
                                currentGroup={currentGroup}
                                activeGroupTab={activeGroupTab}
                                activeSubjectView={publicationPage.activeSubjectView}
                                hasSubjectPaths={publicationPage.hasSubjectPaths}
                                groupPaths={publicationPage.groupPaths}
                                subjectLabel={
                                    publicationPage.hasSubjectPaths
                                        ? publicationPage.currentSubject?.label ||
                                          `Subject ${publicationPage.activeSubjectView + 1}`
                                        : undefined
                                }
                                usageNotesExpanded={publicationPage.usageNotesExpanded}
                                onSubjectSelect={publicationPage.handleSubjectSelect}
                                onUsageNotesToggle={publicationPage.handleUsageNotesToggle}
                            />

                            {publicationPage.playlistVideos.length > 0 && (
                                <PublicationPagePub2Movies
                                    playlistVideos={publicationPage.playlistVideos}
                                    activeGroupTab={activeGroupTab}
                                    activePlaylistVideoIndex={publicationPage.activePlaylistVideoIndex}
                                    playlistVideoError={publicationPage.playlistVideoError}
                                    onPlaylistVideoSelect={publicationPage.handlePlaylistVideoSelect}
                                    onPlaylistVideoError={publicationPage.handlePlaylistVideoError}
                                />
                            )}

                            {publicationPage.hasVizContent && (
                                <PublicationPagePub2Visualizations
                                    currentGroup={currentGroup}
                                    activeGroupTab={activeGroupTab}
                                    activeVizTab={publicationPage.activeVizTab}
                                    activatedViewerTabs={publicationPage.activatedViewerTabs}
                                    hasImageVisualizations={publicationPage.hasImageVisualizations}
                                    viewerLinks={publicationPage.viewerLinks}
                                    onVizTabSelect={publicationPage.handleVizTabSelect}
                                    onViewerTabActivate={publicationPage.handleViewerTabActivate}
                                />
                            )}

                            {publicationPage.hasInteractiveVisualizations && (
                                <PublicationPagePub2InteractiveVisualizations
                                    publicationId={publication?._id}
                                    currentGroup={currentGroup}
                                    activeGroupTab={activeGroupTab}
                                    ivizActivated={publicationPage.ivizActivated}
                                    onViewerActivate={publicationPage.handleInteractiveViewerActivate}
                                />
                            )}

                            <PublicationPagePub2PipelinesAndAssets currentGroup={currentGroup} />
                            <PublicationPagePub2LegacyReleases releases={publication?.releases} />
                        </Box>
                    ) : (
                        <NoGroupsNotice groupCount={publicationPage.groups.length} />
                    )}
                </Box>
            </Box>
            <PublicationPageFooter
                key={publication?._id}
                publication={publication}
                project={project}
                apaCitation={publicationPage.apaCitation}
                hasGroupReadme={!!currentGroup?.readme}
                onCopyCitation={publicationPage.handleCopyCitation}
            />
        </Box>
    );
}

export default PublicationPagePub2;
