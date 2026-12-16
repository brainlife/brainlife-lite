import awsLogo from '@/assets/aws.png';
import Breadcrumbs from '@/ui/Breadcrumbs';
import { useAuth } from '@/app/AuthContext';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import { getHeroOverlayGradient } from '../heroGradient.utils';
import { Settings } from '@mui/icons-material';
import { Box, Button, Typography } from '@mui/material';
import Markdown from '@/ui/Markdown/Markdown';
import PublicationPageRelease from '@features/PublicationPage/components/PublicationPageRelease';
import PublicationVisualizationViewer from '@features/PublicationPage/components/PublicationVisualizationViewer';
import { IProject } from '@/domains/project/Project.model';
import { IPublicationDetail } from '@/domains/publication/Publication.model';
import {
    Calendar,
    ChevronDown,
    ChevronUp,
    Expand,
    ExternalLink,
    FileImage,
    Globe,
    Link as LinkIcon,
} from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import PublicationPathTree from './PublicationPathTree';
import * as hero from './PublicationPageHero.consts';
import * as styles from './PublicationPagePub2.consts';
import PublicationPageFooter from './PublicationPageFooter';
import PublicationPipelineAppCard from './PublicationPipelineAppCard';

interface PublicationPagePub2Props {
    publication: IPublicationDetail | null | undefined;
    project: IProject | null | undefined;
    publicationId?: string;
    resolvedProjectId?: string;
}

function PublicationPagePub2({ publication, project, publicationId, resolvedProjectId }: PublicationPagePub2Props) {
    const { enqueueSnackbar } = useSnackbar();
    const { auth } = useAuth();
    const userId = auth.payload.sub?.toString();
    const isOwner =
        publicationListsUser(publication?.authors, userId) ||
        publicationListsUser(publication?.contributors, userId) ||
        publication?.user_id === userId;
    const publicationsListPath = isOwner ? '/publications?scope=mine' : '/publications?scope=public';
    const { canEdit } = useProjectPrivileges(resolvedProjectId, auth.payload.sub?.toString());
    const [activeGroupTab, setActiveGroupTab] = useState(0);
    const [readmeExpanded, setReadmeExpanded] = useState(false);
    const [activeSubjectView, setActiveSubjectView] = useState(0);
    const [usageNotesExpanded, setUsageNotesExpanded] = useState(false);
    const [activeVizTab, setActiveVizTab] = useState<'images' | `viewer-${number}`>('images');
    const [activatedViewerTabs, setActivatedViewerTabs] = useState<Record<string, boolean>>({});
    const [ivizActivated, setIvizActivated] = useState<Record<string, boolean>>({});
    const [activePlaylistVideoIndex, setActivePlaylistVideoIndex] = useState(0);
    const [playlistVideoError, setPlaylistVideoError] = useState(false);

    const date = useMemo(() => {
        return new Date(publication?.create_date || '').toLocaleDateString();
    }, [publication?.create_date]);

    const groups = useMemo(() => (publication?.groups || []).filter((group) => !group.removed), [publication?.groups]);
    const currentGroup = groups[activeGroupTab];
    const heroBannerUrl = useMemo(() => {
        return resolveBannerImageUrl(publication?.bannerImage);
    }, [publication?.bannerImage]);

    useEffect(() => {
        setReadmeExpanded(false);
        setActiveGroupTab(0);
        setActiveSubjectView(0);
        setUsageNotesExpanded(false);
        setActiveVizTab('images');
        setActivatedViewerTabs({});
        setIvizActivated({});
        setActivePlaylistVideoIndex(0);
        setPlaylistVideoError(false);
    }, [publication?._id]);

    useEffect(() => {
        setReadmeExpanded(false);
        setActiveSubjectView(0);
        setUsageNotesExpanded(false);
        setActiveVizTab('images');
        setActivePlaylistVideoIndex(0);
        setPlaylistVideoError(false);
    }, [activeGroupTab]);

    const renderContactLabel = (contact: unknown) => {
        if (!contact) return 'Unknown';
        if (typeof contact === 'string') return contact;
        const maybeContact = contact as { fullname?: string; email?: string };
        return maybeContact.fullname || maybeContact.email || 'Unknown';
    };

    const groupedAuthors = useMemo(
        () =>
            (currentGroup?.authors || []).map((author) => {
                if (typeof author === 'string') return { name: author };
                return { name: author?.name || renderContactLabel(author) };
            }),
        [currentGroup?.authors]
    );

    const apaCitation = useMemo(() => {
        const year = publication?.create_date ? new Date(publication.create_date).getFullYear() : 'n.d.';
        const title = publication?.name || '';
        const doi = publication?.doi || '';

        let authorStr = '';
        if (groupedAuthors.length === 1) {
            authorStr = groupedAuthors[0].name || '';
        } else if (groupedAuthors.length > 1) {
            const allButLast = groupedAuthors
                .slice(0, -1)
                .map((author) => author.name)
                .join(', ');
            authorStr = `${allButLast}, & ${groupedAuthors[groupedAuthors.length - 1].name}`;
        }

        const parts = [];
        if (authorStr) parts.push(authorStr);
        parts.push(`(${year}).`);
        parts.push(`${title}.`);
        if (doi) parts.push(`https://doi.org/${doi}`);

        return parts.join(' ').trim();
    }, [groupedAuthors, publication?.create_date, publication?.doi, publication?.name]);

    const currentSubject = currentGroup?.subjects?.[activeSubjectView];
    const hasSubjectPaths = !!currentGroup?.subjects?.some((subject) => (subject.paths || []).length > 0);
    const groupPaths = hasSubjectPaths ? currentSubject?.paths || [] : currentGroup?.selectedPaths || [];
    const hasImageVisualizations = !!currentGroup?.visualizations?.some((visualization) => visualization.url);
    const viewerLinks = useMemo(
        () =>
            (currentGroup?.viewerLinks || [])
                .map((viewerLink, index) => ({ ...viewerLink, index }))
                .filter((viewerLink) => !!viewerLink.url),
        [currentGroup?.viewerLinks]
    );
    const hasViewerLinks = viewerLinks.length > 0;
    const hasVizContent = hasImageVisualizations || hasViewerLinks;
    const playlistVideos = (currentGroup?.videoPlaylist || []).filter((movie) => movie.url);
    const hasInteractiveVisualizations = !!currentGroup?.interactiveVisualizations?.some(
        (visualization) => visualization.viewer
    );

    const handleCopyCitation = async () => {
        if (!apaCitation) return;
        try {
            await navigator.clipboard.writeText(apaCitation);
        } catch {
            enqueueSnackbar('Unable to copy citation to clipboard', { variant: 'error' });
        }
    };

    useEffect(() => {
        if (!currentGroup) return;

        if (hasImageVisualizations) {
            setActiveVizTab('images');
            return;
        }

        if (viewerLinks.length > 0) {
            const firstViewerTab = `viewer-${viewerLinks[0].index}` as const;
            setActiveVizTab(firstViewerTab);
            setActivatedViewerTabs((prev) => ({
                ...prev,
                [`${activeGroupTab}-${viewerLinks[0].index}`]: true,
            }));
            return;
        }

        setActiveVizTab('images');
    }, [activeGroupTab, currentGroup, hasImageVisualizations, viewerLinks]);

    return (
        <Box sx={{ ...hero.pageRootSx, fontFamily: (theme) => theme.typography.fontFamily }}>
            {!!publication?.removed && <Box sx={styles.removedAlertSx}>This publication has been removed</Box>}

            <Box sx={styles.heroCoverSx}>
                {heroBannerUrl && (
                    <Box
                        component="img"
                        sx={hero.heroBackgroundImageSx}
                        src={heroBannerUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        loading="eager"
                        decoding="async"
                    />
                )}
                <Box
                    sx={hero.heroOverlaySx}
                    style={{ background: getHeroOverlayGradient(publication?.heroGradient, !!heroBannerUrl) }}
                />

                <Box sx={hero.heroNavSx}>
                    <Box sx={hero.heroNavInnerSx}>
                        <Breadcrumbs
                            breadcrumbs={[
                                {
                                    name: isOwner ? 'My Publications' : 'Public Publications',
                                    path: publicationsListPath,
                                },
                                { name: publication?.name || 'Untitled publication' },
                            ]}
                            sx={{
                                minWidth: 0,
                                '& .MuiLink-root': { color: 'rgba(255, 255, 255, 0.85)' },
                                '& .MuiTypography-root': { color: '#fff' },
                                '& .MuiBreadcrumbs-separator': { color: 'rgba(255, 255, 255, 0.55)' },
                            }}
                        />
                        {canEdit && (
                            <Button
                                component={RouterLink}
                                to={`/publications/${publication?._id || publicationId}/edit`}
                                variant="contained"
                                startIcon={<Settings />}
                                sx={{ flexShrink: 0 }}
                            >
                                Edit
                            </Button>
                        )}
                    </Box>
                </Box>

                <Box sx={hero.heroBodySx}>
                    <Box sx={hero.heroBodyInnerSx}>
                        <Box sx={hero.heroTitleBlockSx}>
                            <Box component="h1" sx={hero.heroNameSx}>
                                {publication?.name}
                            </Box>
                            {!!publication?.desc && (
                                <Box component="p" sx={hero.heroSubtitleSx}>
                                    {publication.desc}
                                </Box>
                            )}
                            <Box sx={hero.heroBadgesSx}>
                                {!!publication?.doi && (
                                    <Box
                                        component="a"
                                        sx={hero.metaBadgeDoiSx}
                                        href={`https://doi.org/${publication.doi}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <LinkIcon size={13} />
                                        {publication.doi}
                                    </Box>
                                )}
                                {!!publication?.create_date && (
                                    <Box component="span" sx={hero.metaBadgeSx}>
                                        <Calendar size={13} />
                                        Published {date}
                                    </Box>
                                )}
                                {!!publication?.license && (
                                    <Box component="span" sx={hero.metaBadgeSx}>
                                        {publication.license}
                                    </Box>
                                )}
                                <Box
                                    component="a"
                                    href="https://registry.opendata.aws/apex/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={hero.metaBadgeAwsSx}
                                >
                                    Powered by <Box component="img" src={awsLogo} alt="AWS" sx={hero.awsLogoSx} />
                                </Box>
                                {(publication?.tags || []).map((topic, index) => (
                                    <Box component="span" sx={hero.metaBadgeTopicSx} key={`${topic}-${index}`}>
                                        {topic}
                                    </Box>
                                ))}
                                {(publication?.ontologyTopics || []).map((topic, index) => (
                                    <Box
                                        component="span"
                                        sx={hero.metaBadgeOntologySx}
                                        key={`${topic.id}-${index}`}
                                        title={`${topic.ontology ? `[${topic.ontology}] ` : ''}${topic.description || ''}`}
                                    >
                                        {topic.label}
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </Box>
                </Box>

                {!!groups.length && (
                    <Box sx={hero.heroTabsSx}>
                        <Box sx={hero.heroTabsInnerSx}>
                            {groups.map((group, index) => (
                                <Box
                                    key={`${group.name || 'group'}-${index}`}
                                    sx={[styles.orgTabSx, index === activeGroupTab && styles.orgTabActiveSx]}
                                    onClick={() => setActiveGroupTab(index)}
                                >
                                    {group.name || `Group ${index + 1}`}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}
            </Box>

            <Box sx={hero.contentSx}>
                <Box sx={hero.contentInnerSx}>
                    {!groups.length ? (
                        <Box sx={hero.contentSectionSx}>
                            <Typography color="text.secondary">
                                No groups have been added to this publication yet.
                            </Typography>
                        </Box>
                    ) : currentGroup ? (
                        <Box sx={hero.contentGroupSx}>
                            {(currentGroup.desc || currentGroup.readme) && (
                                <Box component="section" sx={hero.contentSectionSx}>
                                    <Box sx={hero.contentSectionHeaderSx}>
                                        <Box component="h3" sx={styles.sectionTitleSx}>
                                            About this dataset
                                        </Box>
                                    </Box>
                                    {currentGroup.desc && (
                                        <Box component="p" sx={styles.descriptionTextSx}>
                                            {currentGroup.desc}
                                        </Box>
                                    )}
                                    {currentGroup.readme && (
                                        <>
                                            <Box
                                                sx={[
                                                    styles.readmeBlockSx,
                                                    readmeExpanded && styles.readmeBlockExpandedSx,
                                                ]}
                                            >
                                                <Markdown markdown={currentGroup.readme || ''} />
                                                <Box
                                                    aria-hidden="true"
                                                    component="span"
                                                    sx={[
                                                        styles.readmeFadeSx,
                                                        readmeExpanded && styles.readmeFadeExpandedSx,
                                                    ]}
                                                />
                                            </Box>
                                            <Box sx={styles.readMoreToggleSx}>
                                                <Box
                                                    component="span"
                                                    sx={styles.readMoreButtonSx}
                                                    onClick={() => setReadmeExpanded((prev) => !prev)}
                                                >
                                                    {readmeExpanded ? 'Collapse' : 'Read More'}
                                                </Box>
                                            </Box>
                                        </>
                                    )}
                                </Box>
                            )}

                            <Box component="section" sx={hero.contentSectionSx}>
                                <Box sx={hero.contentSectionHeaderSx}>
                                    <Box component="h3" sx={styles.sectionTitleSx}>
                                        Authors &amp; Affiliations
                                    </Box>
                                </Box>
                                {currentGroup.authors && currentGroup.authors.length > 0 ? (
                                    <>
                                        <Box sx={styles.authorsInlineSx}>
                                            {currentGroup.authors.map((author, index) => {
                                                const name =
                                                    typeof author === 'string' ? author : author?.name || 'Unknown';
                                                const aff = typeof author === 'string' ? [] : author.aff || [];
                                                return (
                                                    <span key={`${name}-${index}`}>
                                                        {index > 0 && (
                                                            <Box component="span" sx={styles.authorSeparatorSx}>
                                                                ,{' '}
                                                            </Box>
                                                        )}
                                                        <Box component="span" sx={styles.authorNameSx}>
                                                            {name}
                                                        </Box>
                                                        {!!aff.length && (
                                                            <Box component="sup" sx={styles.authorAffiliationSx}>
                                                                {aff.map((item) => item + 1).join(',')}
                                                            </Box>
                                                        )}
                                                    </span>
                                                );
                                            })}
                                        </Box>
                                        {!!currentGroup.affiliations?.length && (
                                            <Box component="ol" sx={styles.affiliationsKeySx}>
                                                {currentGroup.affiliations.map((affiliation, index) => (
                                                    <li key={`${affiliation}-${index}`}>{affiliation}</li>
                                                ))}
                                            </Box>
                                        )}
                                    </>
                                ) : (
                                    <Box sx={styles.authorsInlineSx}>
                                        {(publication?.authors || []).map((author, index) => (
                                            <span key={`${renderContactLabel(author)}-${index}`}>
                                                {index > 0 && (
                                                    <Box component="span" sx={styles.authorSeparatorSx}>
                                                        ,{' '}
                                                    </Box>
                                                )}
                                                <Box component="span" sx={styles.authorNameSx}>
                                                    {renderContactLabel(author)}
                                                </Box>
                                            </span>
                                        ))}
                                    </Box>
                                )}
                                {!!publication?.contributors?.length && (
                                    <Box sx={styles.contributorsRowSx}>
                                        <Box component="span" sx={styles.contributorsLabelSx}>
                                            Contributors:
                                        </Box>
                                        {publication.contributors.map((contributor, index) => (
                                            <span key={`${renderContactLabel(contributor)}-${index}`}>
                                                {index > 0 && (
                                                    <Box component="span" sx={styles.contributorSeparatorSx}>
                                                        {' '}
                                                        ·{' '}
                                                    </Box>
                                                )}
                                                {renderContactLabel(contributor)}
                                            </span>
                                        ))}
                                    </Box>
                                )}
                            </Box>

                            <Box component="section" sx={hero.contentSectionSx}>
                                <Box sx={hero.contentSectionHeaderSx}>
                                    <Box component="h3" sx={styles.sectionTitleSx}>
                                        Dataset Files
                                    </Box>
                                    {!!currentGroup.name && (
                                        <Box component="small" sx={styles.sectionSubtitleSx}>
                                            {currentGroup.name}
                                        </Box>
                                    )}
                                </Box>

                                {hasSubjectPaths && !!currentGroup.subjects?.length && (
                                    <Box sx={styles.subjectSelectorSx}>
                                        {currentGroup.subjects.map((subject, index) => (
                                            <Box
                                                component="button"
                                                key={`${subject.label || 'subject'}-${index}`}
                                                type="button"
                                                sx={[
                                                    styles.subjectButtonSx,
                                                    index === activeSubjectView && styles.selectedPillSx,
                                                ]}
                                                onClick={() => setActiveSubjectView(index)}
                                            >
                                                {subject.label || `Subject ${index + 1}`}
                                            </Box>
                                        ))}
                                    </Box>
                                )}

                                <PublicationPathTree
                                    key={`${currentGroup._id || activeGroupTab}-${hasSubjectPaths ? activeSubjectView : 'group'}`}
                                    paths={groupPaths}
                                    emptyMessage={`No dataset files configured for ${currentGroup.name || 'this group'}.`}
                                    bucketName={currentGroup.s3bucket}
                                    rootPrefix={currentGroup.s3prefix}
                                    publicationId={publication?._id}
                                    groupId={currentGroup._id}
                                    groupIndex={activeGroupTab}
                                    groupBySubject={currentGroup.groupBySubject}
                                    cohortRestrict={currentGroup.cohortRestrict}
                                    allowedCohorts={currentGroup.allowedCohorts}
                                    subjectLabel={
                                        hasSubjectPaths
                                            ? currentSubject?.label || `Subject ${activeSubjectView + 1}`
                                            : undefined
                                    }
                                />

                                {!!currentGroup.usageNotes && (
                                    <Box sx={styles.usageNotesSectionSx}>
                                        <Box
                                            component="button"
                                            type="button"
                                            sx={styles.usageNotesToggleSx}
                                            onClick={() => setUsageNotesExpanded((prev) => !prev)}
                                        >
                                            How to Use the Data
                                            {usageNotesExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                        </Box>
                                        {usageNotesExpanded && (
                                            <Box sx={styles.usageNotesBodySx}>
                                                <Box component="pre" sx={styles.usageNotesPreSx}>
                                                    {currentGroup.usageNotes}
                                                </Box>
                                            </Box>
                                        )}
                                    </Box>
                                )}
                            </Box>

                            {playlistVideos.length > 0 && (
                                <Box component="section" sx={hero.contentSectionSx}>
                                    <Box sx={hero.contentSectionHeaderSx}>
                                        <Box component="h3" sx={styles.sectionTitleSx}>
                                            Movies
                                        </Box>
                                    </Box>
                                    <Box sx={styles.videoPlaylistPaneSx}>
                                        {playlistVideoError ? (
                                            <Box sx={styles.videoPlaylistErrorSx}>
                                                <span>This video format could not be played in your browser.</span>
                                                {playlistVideos.length > 1 && (
                                                    <Box
                                                        component="button"
                                                        type="button"
                                                        sx={styles.videoPlaylistButtonSx}
                                                        onClick={() => {
                                                            setActivePlaylistVideoIndex(
                                                                (activePlaylistVideoIndex + 1) % playlistVideos.length
                                                            );
                                                            setPlaylistVideoError(false);
                                                        }}
                                                    >
                                                        Skip to next
                                                    </Box>
                                                )}
                                            </Box>
                                        ) : (
                                            <Box
                                                component="video"
                                                key={`${activeGroupTab}-${activePlaylistVideoIndex}`}
                                                sx={styles.videoPlaylistPlayerSx}
                                                autoPlay
                                                controls
                                                muted
                                                playsInline
                                                preload="metadata"
                                                onEnded={() =>
                                                    setActivePlaylistVideoIndex(
                                                        (activePlaylistVideoIndex + 1) % playlistVideos.length
                                                    )
                                                }
                                                onError={() => setPlaylistVideoError(true)}
                                            >
                                                <source src={playlistVideos[activePlaylistVideoIndex]?.url} />
                                            </Box>
                                        )}
                                        {playlistVideos.length > 1 && (
                                            <Box sx={styles.videoPlaylistControlsSx}>
                                                {playlistVideos.map((movie, index) => (
                                                    <Box
                                                        component="button"
                                                        key={`${movie.url}-${index}`}
                                                        type="button"
                                                        sx={[
                                                            styles.videoPlaylistButtonSx,
                                                            index === activePlaylistVideoIndex &&
                                                                styles.videoPlaylistButtonActiveSx,
                                                        ]}
                                                        onClick={() => {
                                                            setActivePlaylistVideoIndex(index);
                                                            setPlaylistVideoError(false);
                                                        }}
                                                    >
                                                        {movie.title || `Movie ${index + 1}`}
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}
                                    </Box>
                                </Box>
                            )}

                            {hasVizContent && (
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
                                                sx={[
                                                    styles.vizTabButtonSx,
                                                    activeVizTab === 'images' && styles.selectedPillSx,
                                                ]}
                                                onClick={() => setActiveVizTab('images')}
                                            >
                                                <FileImage size={14} />
                                                Images
                                            </Box>
                                        )}
                                        {viewerLinks.map((viewerLink) => {
                                            const tabId = `viewer-${viewerLink.index}` as const;
                                            const activationKey = `${activeGroupTab}-${viewerLink.index}`;
                                            return (
                                                <Box
                                                    component="button"
                                                    key={`${viewerLink.title || 'viewer'}-${viewerLink.index}`}
                                                    type="button"
                                                    sx={[
                                                        styles.vizTabButtonSx,
                                                        activeVizTab === tabId && styles.selectedPillSx,
                                                    ]}
                                                    onClick={() => {
                                                        setActiveVizTab(tabId);
                                                        setActivatedViewerTabs((prev) => ({
                                                            ...prev,
                                                            [activationKey]: true,
                                                        }));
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
                                                    <Box
                                                        sx={styles.vizCardSx}
                                                        key={`${visualization.url || 'viz'}-${index}`}
                                                    >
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
                                        const activationKey = `${activeGroupTab}-${viewerLink.index}`;
                                        const isActive = activeVizTab === tabId;
                                        const isActivated = activatedViewerTabs[activationKey] === true || isActive;
                                        if (!isActivated) return null;

                                        return (
                                            <Box
                                                sx={[
                                                    styles.viewerLinkPaneSx,
                                                    !isActive && styles.viewerLinkPaneHiddenSx,
                                                ]}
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
                            )}

                            {hasInteractiveVisualizations && (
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
                                            const isActivated =
                                                visualization.autoload !== false ||
                                                visualization.viewer === 'neuroglancer' ||
                                                visualization.viewer === 'zarrview' ||
                                                ivizActivated[activationKey] === true;
                                            const groupRef = currentGroup._id || String(activeGroupTab);
                                            const viewerHref = `/pub-view/${encodeURIComponent(
                                                publication?._id || ''
                                            )}/${encodeURIComponent(groupRef)}/${index}`;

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
                                                                    ? {
                                                                          backgroundImage: `url(${visualization.thumbnail})`,
                                                                      }
                                                                    : undefined
                                                            }
                                                            onClick={() =>
                                                                setIvizActivated((prev) => ({
                                                                    ...prev,
                                                                    [activationKey]: true,
                                                                }))
                                                            }
                                                            title="Click to load viewer"
                                                        >
                                                            <Box
                                                                sx={[
                                                                    styles.ivizThumbnailOverlaySx,
                                                                    !!visualization.thumbnail &&
                                                                        styles.ivizThumbnailOverlayWithImageSx,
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
                                                                publicationId={publication?._id || ''}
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
                            )}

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

                            {!!(publication?.releases || []).length && (
                                <Box component="section" sx={hero.contentSectionSx}>
                                    <Box sx={hero.contentSectionHeaderSx}>
                                        <Box component="h3" sx={styles.sectionTitleSx}>
                                            Legacy Releases
                                        </Box>
                                    </Box>
                                    <Box>
                                        {(publication?.releases || []).map((release) => (
                                            <PublicationPageRelease key={release._id} {...release} />
                                        ))}
                                    </Box>
                                </Box>
                            )}
                        </Box>
                    ) : null}
                </Box>
            </Box>
            <PublicationPageFooter
                key={publication?._id}
                publication={publication}
                project={project}
                apaCitation={apaCitation}
                hasGroupReadme={!!currentGroup?.readme}
                onCopyCitation={handleCopyCitation}
            />
        </Box>
    );
}

function publicationListsUser(people: unknown[] | undefined, userId: string | undefined): boolean {
    if (!userId) return false;
    return (people ?? []).some((person) => {
        if (typeof person === 'string' || typeof person === 'number') return String(person) === userId;
        if (!person || typeof person !== 'object' || !('sub' in person)) return false;
        const sub = person.sub;
        return (typeof sub === 'string' || typeof sub === 'number') && String(sub) === userId;
    });
}

export default PublicationPagePub2;
