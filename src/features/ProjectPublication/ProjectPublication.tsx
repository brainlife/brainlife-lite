import AvatarProfileProjectUser from '@/components/AvatarProfile/AvatarProfileProjectUser';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import DisplayLicenseInfo from '@/components/DisplayLicenseInfo/DisplayLicenseInfo';
import ExpandableText from '@/components/ExpandableText';
import PageSection from '@/components/PageSection';
import AppRoutesStyles from '@/AppRoutes.styles';
import { projectQueries } from '@/hooks/projectQueries';
import { publicationQueries } from '@/hooks/publicationQueries';
import { resolveBannerImageUrl } from '@/utils/bannerImage';
import awsLogo from '@/assets/aws.png';
import brainlifeLogo from '@/assets/logo.svg';
import { Box, Button, Chip, Paper, Skeleton, Stack, Typography } from '@mui/material';
import Citation from '@components/Citation';
import Markdown from '@components/Markdown/Markdown';
import PublicationPathTree from './components/PublicationPathTree';
import ProjectPublicationRelease from '@features/ProjectPublication/components/ProjectPublicationRelease';
import PublicationVisualizationViewer from '@features/ProjectPublication/components/PublicationVisualizationViewer';
import { useQuery } from '@tanstack/react-query';
import {
    Calendar,
    ChevronDown,
    ChevronRight,
    ChevronUp,
    Copy,
    Expand,
    Edit,
    ExternalLink,
    FileImage,
    Globe,
    Link as LinkIcon,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, matchPath, useLocation, useNavigate, useParams } from 'react-router-dom';
import './ProjectPublication.pub2.css';

interface IDataSourceSummary {
    path?: string;
    dataset_description?: {
        Name?: string;
    };
}

function ProjectPublication() {
    const { publicationId, projectId } = useParams<{ publicationId: string; projectId: string }>();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const {
        data: publication,
        isLoading: getPublicationIsLoading,
        isError: getPublicationIsError,
    } = useQuery(publicationQueries.detail(publicationId));
    const publicationProjectId = useMemo(() => {
        if (!publication?.project) return undefined;
        if (typeof publication.project === 'string') return publication.project;
        return publication.project._id;
    }, [publication?.project]);

    const resolvedProjectId = projectId || publicationProjectId;

    useEffect(() => {
        const isGlobalPubRoute = pathname.startsWith('/publications/') || pathname.startsWith('/pubs/');
        const isProjectPubDetailRoute = !!matchPath('/projects/:projectId/publications/:publicationId', pathname);
        if ((!isGlobalPubRoute && !isProjectPubDetailRoute) || !publication?._id || !publicationId) return;

        const canonicalId = publication.slug || publication.doi || publication._id;
        if (!canonicalId) return;

        const encodedCanonical = encodeURIComponent(canonicalId);
        const shouldCanonicalize =
            isProjectPubDetailRoute || pathname.startsWith('/pubs/') || publicationId !== canonicalId;

        if (!shouldCanonicalize) return;

        navigate(`/publications/${encodedCanonical}`, { replace: true });
    }, [navigate, pathname, publication?._id, publication?.doi, publication?.slug, publicationId]);

    const {
        data: project,
        isLoading: getProjectIsLoading,
        isError: getProjectIsError,
    } = useQuery(projectQueries.detail(resolvedProjectId));
    const [activeGroupTab, setActiveGroupTab] = useState(0);
    const [readmeExpanded, setReadmeExpanded] = useState(false);
    const [activeSubjectView, setActiveSubjectView] = useState(0);
    const [usageNotesExpanded, setUsageNotesExpanded] = useState(false);
    const [activeVizTab, setActiveVizTab] = useState<'images' | `viewer-${number}`>('images');
    const [relatedPaperLimit, setRelatedPaperLimit] = useState(3);
    const [activatedViewerTabs, setActivatedViewerTabs] = useState<Record<string, boolean>>({});
    const [ivizActivated, setIvizActivated] = useState<Record<string, boolean>>({});
    const [activePlaylistVideoIndex, setActivePlaylistVideoIndex] = useState(0);
    const [playlistVideoError, setPlaylistVideoError] = useState(false);

    const ref = useRef<
        {
            titleRef: HTMLDivElement | null;
            dataRef: HTMLHeadingElement | null;
            preprocessingRef: HTMLHeadingElement | null;
            analysisRef: HTMLHeadingElement | null;
        }[]
    >([]);
    const publicationTitleRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        if (!publication?.releases) return;
        ref.current = [];
        publication.releases.forEach(() => {
            ref.current.push({
                titleRef: null,
                dataRef: null,
                preprocessingRef: null,
                analysisRef: null,
            });
        });
    }, [publication?.releases]);

    const date = useMemo(() => {
        return new Date(publication?.create_date || '').toLocaleDateString();
    }, [publication?.create_date]);

    const groups = useMemo(() => (publication?.groups || []).filter((group) => !group.removed), [publication?.groups]);
    const currentGroup = groups[activeGroupTab];
    const heroBannerUrl = useMemo(() => {
        return resolveBannerImageUrl(publication?.bannerImage);
    }, [publication?.bannerImage]);
    const isPub2Style = !!(heroBannerUrl || publication?.heroGradient || publication?.slug || groups.length);

    const overlayStyle = useMemo(() => {
        const gradient = publication?.heroGradient || 'ocean';
        const hasBanner = !!heroBannerUrl;
        const gradients: Record<string, string> = {
            ocean: hasBanner
                ? 'linear-gradient(180deg, rgba(8,38,79,0.14) 0%, rgba(7,26,56,0.58) 100%)'
                : 'linear-gradient(180deg, rgba(8,38,79,0.35) 0%, rgba(7,26,56,0.78) 100%)',
            crimson: hasBanner
                ? 'linear-gradient(180deg, rgba(92,16,33,0.14) 0%, rgba(42,9,19,0.60) 100%)'
                : 'linear-gradient(180deg, rgba(92,16,33,0.34) 0%, rgba(42,9,19,0.82) 100%)',
            twilight: hasBanner
                ? 'linear-gradient(180deg, rgba(48,38,89,0.14) 0%, rgba(16,14,40,0.60) 100%)'
                : 'linear-gradient(180deg, rgba(48,38,89,0.34) 0%, rgba(16,14,40,0.84) 100%)',
            forest: hasBanner
                ? 'linear-gradient(180deg, rgba(21,69,53,0.14) 0%, rgba(10,33,27,0.60) 100%)'
                : 'linear-gradient(180deg, rgba(21,69,53,0.34) 0%, rgba(10,33,27,0.84) 100%)',
            slate: hasBanner
                ? 'linear-gradient(180deg, rgba(47,65,86,0.14) 0%, rgba(20,26,35,0.60) 100%)'
                : 'linear-gradient(180deg, rgba(47,65,86,0.34) 0%, rgba(20,26,35,0.84) 100%)',
        };
        return { background: gradients[gradient] || gradients.ocean };
    }, [heroBannerUrl, publication?.heroGradient]);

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
        setRelatedPaperLimit(3);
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

    const sortedRelatedPapers = useMemo(
        () =>
            [...(publication?.relatedPapers || [])].sort(
                (left, right) => (right.citationCount || 0) - (left.citationCount || 0)
            ),
        [publication?.relatedPapers]
    );

    const dataSources = useMemo<IDataSourceSummary[]>(() => {
        if (typeof project === 'string') return [];
        return (project?.importedDLDatasets || []) as IDataSourceSummary[];
    }, [project]);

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
            /* no-op */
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

    if (getProjectIsLoading || getPublicationIsLoading) {
        return (
            <Box sx={{ pt: 2 }}>
                <Skeleton height={20} sx={{ mb: 2 }} />
                <Skeleton height={40} sx={{ mb: 2 }} />
                <Skeleton height={20} sx={{ mb: 2 }} />
                <Skeleton height={30} width={100} sx={{ mb: 2 }} />
                <Skeleton height={20} sx={{ mb: 2 }} />
                <Skeleton height={60} sx={{ mb: 2 }} />
                <Skeleton height={60} sx={{ mb: 2 }} />
                <Skeleton height={200} sx={{ mb: 2 }} />
            </Box>
        );
    }

    if ((!!resolvedProjectId && getProjectIsError) || getPublicationIsError) {
        return (
            <Typography color="error" sx={{ my: 2 }}>
                There was an error loading the publication, please try again.
            </Typography>
        );
    }

    if (isPub2Style) {
        return (
            <Box className="project-publication-pub2" sx={{ fontFamily: (theme) => theme.typography.fontFamily }}>
                {!!publication?.removed && <Box className="pub-removed-alert">This publication has been removed</Box>}

                <Box className="org-hero">
                    {heroBannerUrl && (
                        <img
                            className="org-hero-bg"
                            src={heroBannerUrl}
                            alt=""
                            referrerPolicy="no-referrer"
                            loading="eager"
                            decoding="async"
                        />
                    )}
                    <Box className="org-hero-overlay" style={overlayStyle} />

                    <Box className="hero-nav">
                        <Box className="hero-nav-inner">
                            <Box className="brainlife-brand">
                                <img src={brainlifeLogo} alt="brainlife.io" className="brainlife-logo-img" />
                                <span className="brainlife-wordmark">brainlife.io</span>
                            </Box>
                            {!!resolvedProjectId && (
                                <Link
                                    className="header-edit-btn"
                                    to={`/publications/${publication?._id || publicationId}/edit`}
                                >
                                    <Edit size={15} />
                                    <span>Edit</span>
                                </Link>
                            )}
                        </Box>
                    </Box>

                    <Box className="hero-body">
                        <Box className="hero-body-inner">
                            <Box className="org-title-block">
                                <h1 className="org-name">{publication?.name}</h1>
                                {!!publication?.desc && <p className="org-subtitle">{publication.desc}</p>}
                                <Box className="org-meta-badges">
                                    {!!publication?.doi && (
                                        <a
                                            className="meta-badge meta-badge-doi"
                                            href={`https://doi.org/${publication.doi}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <LinkIcon size={13} />
                                            {publication.doi}
                                        </a>
                                    )}
                                    {!!publication?.create_date && (
                                        <span className="meta-badge">
                                            <Calendar size={13} />
                                            Published {date}
                                        </span>
                                    )}
                                    {!!publication?.license && (
                                        <span className="meta-badge">{publication.license}</span>
                                    )}
                                    <a
                                        href="https://registry.opendata.aws/apex/"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="meta-badge meta-badge-aws"
                                    >
                                        Powered by <img src={awsLogo} alt="AWS" className="aws-logo-img" />
                                    </a>
                                    {(publication?.tags || []).map((topic, index) => (
                                        <span className="meta-badge meta-badge-topic" key={`${topic}-${index}`}>
                                            {topic}
                                        </span>
                                    ))}
                                    {(publication?.ontologyTopics || []).map((topic, index) => (
                                        <span
                                            className="meta-badge meta-badge-ontology"
                                            key={`${topic.id}-${index}`}
                                            title={`${topic.ontology ? `[${topic.ontology}] ` : ''}${topic.description || ''}`}
                                        >
                                            {topic.label}
                                        </span>
                                    ))}
                                </Box>
                            </Box>
                        </Box>
                    </Box>

                    {!!groups.length && (
                        <Box className="org-tabs">
                            <Box className="org-tabs-inner">
                                {groups.map((group, index) => (
                                    <Box
                                        key={`${group.name || 'group'}-${index}`}
                                        className={`org-tab${index === activeGroupTab ? ' active' : ''}`}
                                        onClick={() => setActiveGroupTab(index)}
                                    >
                                        {group.name || `Group ${index + 1}`}
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    )}
                </Box>

                <Box className="org-content">
                    <Box className="org-content-inner">
                        {!groups.length ? (
                            <Box className="content-section">
                                <Typography color="text.secondary">
                                    No groups have been added to this publication yet.
                                </Typography>
                            </Box>
                        ) : currentGroup ? (
                            <Box className="group-content">
                                {(currentGroup.desc || currentGroup.readme) && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">About this dataset</h3>
                                        </div>
                                        {currentGroup.desc && <p className="description-text">{currentGroup.desc}</p>}
                                        {currentGroup.readme && (
                                            <>
                                                <div className={`readme-block${readmeExpanded ? '' : ' collapsed'}`}>
                                                    <Markdown markdown={currentGroup.readme || ''} />
                                                </div>
                                                <div className="read-more-toggle">
                                                    <span
                                                        className="read-more-btn"
                                                        onClick={() => setReadmeExpanded((prev) => !prev)}
                                                    >
                                                        {readmeExpanded ? 'Collapse' : 'Read More'}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </section>
                                )}

                                <section className="content-section">
                                    <div className="section-header">
                                        <h3 className="section-title">Authors &amp; Affiliations</h3>
                                    </div>
                                    {currentGroup.authors && currentGroup.authors.length > 0 ? (
                                        <>
                                            <div className="authors-inline">
                                                {currentGroup.authors.map((author, index) => {
                                                    const name =
                                                        typeof author === 'string' ? author : author?.name || 'Unknown';
                                                    const aff = typeof author === 'string' ? [] : author.aff || [];
                                                    return (
                                                        <span key={`${name}-${index}`}>
                                                            {index > 0 && <span className="author-sep">, </span>}
                                                            <span className="author-name">{name}</span>
                                                            {!!aff.length && (
                                                                <sup className="author-aff-sup">
                                                                    {aff.map((item) => item + 1).join(',')}
                                                                </sup>
                                                            )}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                            {!!currentGroup.affiliations?.length && (
                                                <ol className="affiliations-key">
                                                    {currentGroup.affiliations.map((affiliation, index) => (
                                                        <li key={`${affiliation}-${index}`}>{affiliation}</li>
                                                    ))}
                                                </ol>
                                            )}
                                        </>
                                    ) : (
                                        <div className="authors-inline">
                                            {(publication?.authors || []).map((author, index) => (
                                                <span key={`${renderContactLabel(author)}-${index}`}>
                                                    {index > 0 && <span className="author-sep">, </span>}
                                                    <span className="author-name">{renderContactLabel(author)}</span>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    {!!publication?.contributors?.length && (
                                        <div className="contributors-row">
                                            <span className="contributors-label">Contributors:</span>
                                            {publication.contributors.map((contributor, index) => (
                                                <span key={`${renderContactLabel(contributor)}-${index}`}>
                                                    {index > 0 && <span className="separator"> · </span>}
                                                    {renderContactLabel(contributor)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </section>

                                <section className="content-section filetree-section">
                                    <div className="section-header">
                                        <h3 className="section-title">Dataset Files</h3>
                                        {!!currentGroup.name && (
                                            <small className="section-subtitle">{currentGroup.name}</small>
                                        )}
                                    </div>

                                    {hasSubjectPaths && !!currentGroup.subjects?.length && (
                                        <div className="subject-selector">
                                            {currentGroup.subjects.map((subject, index) => (
                                                <button
                                                    key={`${subject.label || 'subject'}-${index}`}
                                                    type="button"
                                                    className={`subject-selector-btn${index === activeSubjectView ? ' is-active' : ''}`}
                                                    onClick={() => setActiveSubjectView(index)}
                                                >
                                                    {subject.label || `Subject ${index + 1}`}
                                                </button>
                                            ))}
                                        </div>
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
                                    />

                                    {!!currentGroup.usageNotes && (
                                        <div className="usage-notes-section">
                                            <button
                                                type="button"
                                                className="usage-notes-toggle"
                                                onClick={() => setUsageNotesExpanded((prev) => !prev)}
                                            >
                                                How to Use the Data
                                                {usageNotesExpanded ? (
                                                    <ChevronUp size={14} />
                                                ) : (
                                                    <ChevronDown size={14} />
                                                )}
                                            </button>
                                            {usageNotesExpanded && (
                                                <div className="usage-notes-body">
                                                    <pre className="usage-notes-pre">{currentGroup.usageNotes}</pre>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </section>

                                {playlistVideos.length > 0 && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">Movies</h3>
                                        </div>
                                        <div className="video-playlist-pane">
                                            {playlistVideoError ? (
                                                <div className="video-playlist-error">
                                                    <span>This video format could not be played in your browser.</span>
                                                    {playlistVideos.length > 1 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setActivePlaylistVideoIndex(
                                                                    (activePlaylistVideoIndex + 1) %
                                                                        playlistVideos.length
                                                                );
                                                                setPlaylistVideoError(false);
                                                            }}
                                                        >
                                                            Skip to next
                                                        </button>
                                                    )}
                                                </div>
                                            ) : (
                                                <video
                                                    key={`${activeGroupTab}-${activePlaylistVideoIndex}`}
                                                    className="video-playlist-player"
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
                                                </video>
                                            )}
                                            {playlistVideos.length > 1 && (
                                                <div className="video-playlist-controls">
                                                    {playlistVideos.map((movie, index) => (
                                                        <button
                                                            key={`${movie.url}-${index}`}
                                                            type="button"
                                                            className={`video-playlist-btn${index === activePlaylistVideoIndex ? ' is-active' : ''}`}
                                                            onClick={() => {
                                                                setActivePlaylistVideoIndex(index);
                                                                setPlaylistVideoError(false);
                                                            }}
                                                        >
                                                            {movie.title || `Movie ${index + 1}`}
                                                        </button>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </section>
                                )}

                                {hasVizContent && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">Visualizations</h3>
                                        </div>

                                        <div className="viz-tab-strip">
                                            {hasImageVisualizations && (
                                                <button
                                                    type="button"
                                                    className={`viz-tab-btn${activeVizTab === 'images' ? ' is-active' : ''}`}
                                                    onClick={() => setActiveVizTab('images')}
                                                >
                                                    <FileImage size={14} />
                                                    Images
                                                </button>
                                            )}
                                            {viewerLinks.map((viewerLink) => {
                                                const tabId = `viewer-${viewerLink.index}` as const;
                                                const activationKey = `${activeGroupTab}-${viewerLink.index}`;
                                                return (
                                                    <button
                                                        key={`${viewerLink.title || 'viewer'}-${viewerLink.index}`}
                                                        type="button"
                                                        className={`viz-tab-btn${activeVizTab === tabId ? ' is-active' : ''}`}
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
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {activeVizTab === 'images' && hasImageVisualizations && (
                                            <div className="viz-grid">
                                                {(currentGroup.visualizations || [])
                                                    .filter((visualization) => visualization.url)
                                                    .map((visualization, index) => (
                                                        <div
                                                            className="viz-card"
                                                            key={`${visualization.url || 'viz'}-${index}`}
                                                        >
                                                            <img
                                                                src={visualization.url}
                                                                alt={
                                                                    visualization.caption ||
                                                                    `Visualization ${index + 1}`
                                                                }
                                                                className="viz-img"
                                                            />
                                                            {!!visualization.caption && (
                                                                <p className="viz-caption">{visualization.caption}</p>
                                                            )}
                                                        </div>
                                                    ))}
                                            </div>
                                        )}

                                        {viewerLinks.map((viewerLink) => {
                                            const tabId = `viewer-${viewerLink.index}` as const;
                                            const activationKey = `${activeGroupTab}-${viewerLink.index}`;
                                            const isActive = activeVizTab === tabId;
                                            const isActivated = activatedViewerTabs[activationKey] === true || isActive;
                                            if (!isActivated) return null;

                                            return (
                                                <div
                                                    className={`viewer-link-pane${isActive ? '' : ' viewer-link-pane--hidden'}`}
                                                    key={`${viewerLink.url}-${viewerLink.index}`}
                                                >
                                                    <iframe
                                                        src={viewerLink.url}
                                                        className="viewer-link-iframe"
                                                        title={viewerLink.title || `Viewer ${viewerLink.index + 1}`}
                                                        allowFullScreen
                                                        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                                                    />
                                                    <div className="viewer-link-bar">
                                                        <span className="viewer-link-title">
                                                            {viewerLink.title || `Viewer ${viewerLink.index + 1}`}
                                                        </span>
                                                        <a
                                                            href={viewerLink.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="viewer-link-open"
                                                        >
                                                            <ExternalLink size={14} />
                                                            <span>Open in new tab</span>
                                                        </a>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </section>
                                )}

                                {hasInteractiveVisualizations && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">Interactive Visualizations</h3>
                                        </div>
                                        <div className="iviz-gallery">
                                            {(currentGroup.interactiveVisualizations || []).map(
                                                (visualization, index) => {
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
                                                        <div className="iviz-card" key={`${viewerHref}-${index}`}>
                                                            <div className="iviz-card-header">
                                                                {!!visualization.viewer && (
                                                                    <span className="iviz-badge">
                                                                        {visualization.viewer}
                                                                    </span>
                                                                )}
                                                                {!!visualization.datatype && (
                                                                    <span className="iviz-datatype">
                                                                        {visualization.datatype}
                                                                    </span>
                                                                )}
                                                                <a
                                                                    className="iviz-fullscreen-link"
                                                                    href={viewerHref}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    title="Open in full screen"
                                                                >
                                                                    <Expand size={14} />
                                                                </a>
                                                            </div>

                                                            {!isActivated ? (
                                                                <div
                                                                    className={`iviz-thumbnail${visualization.thumbnail ? ' iviz-thumbnail--has-image' : ''}`}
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
                                                                    <div className="iviz-thumbnail-overlay">
                                                                        <span className="iviz-thumbnail-label">
                                                                            Click to load viewer
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            ) : (
                                                                <div className="iviz-iframe">
                                                                    <PublicationVisualizationViewer
                                                                        publicationId={publication?._id || ''}
                                                                        groupRef={groupRef}
                                                                        visualizationIndex={index}
                                                                    />
                                                                </div>
                                                            )}

                                                            {!!visualization.caption && (
                                                                <p className="iviz-caption">{visualization.caption}</p>
                                                            )}
                                                        </div>
                                                    );
                                                }
                                            )}
                                        </div>
                                    </section>
                                )}

                                {!!currentGroup.apps?.length && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">Dataset Pipelines</h3>
                                        </div>
                                        <div className="pipeline-apps-grid">
                                            {currentGroup.apps.map((app, index) => {
                                                if (!app || typeof app === 'string') return null;
                                                return (
                                                    <a
                                                        key={`${app._id}-${index}`}
                                                        href={`/apps/${app._id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="pipeline-app-card"
                                                    >
                                                        {app.avatar ? (
                                                            <img
                                                                src={app.avatar}
                                                                alt={app.name}
                                                                className="pipeline-app-avatar"
                                                            />
                                                        ) : (
                                                            <div className="pipeline-app-avatar pipeline-app-avatar-fallback">
                                                                {app.name?.slice(0, 1) || 'A'}
                                                            </div>
                                                        )}
                                                        <div className="pipeline-app-meta">
                                                            <div className="pipeline-app-name">{app.name}</div>
                                                            {!!(app.desc_override || app.desc) && (
                                                                <div className="pipeline-app-desc">
                                                                    {(app.desc_override || app.desc).slice(0, 120)}
                                                                    {(app.desc_override || app.desc).length > 120
                                                                        ? '…'
                                                                        : ''}
                                                                </div>
                                                            )}
                                                            {!!app.doi && (
                                                                <div className="pipeline-app-doi">{app.doi}</div>
                                                            )}
                                                        </div>
                                                        <ExternalLink size={14} className="pipeline-app-link-icon" />
                                                    </a>
                                                );
                                            })}
                                        </div>
                                    </section>
                                )}

                                {!!currentGroup.resources?.length && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">Assets</h3>
                                        </div>
                                        <ul className="resources-list">
                                            {currentGroup.resources.map((resource, index) => (
                                                <li key={`${resource.label || 'resource'}-${index}`}>
                                                    <a
                                                        className="resource-link"
                                                        href={resource.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <ExternalLink size={14} />
                                                        {resource.label || resource.url || `Asset ${index + 1}`}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                )}

                                {!!(publication?.releases || []).length && (
                                    <section className="content-section">
                                        <div className="section-header">
                                            <h3 className="section-title">Legacy Releases</h3>
                                        </div>
                                        <Box>
                                            {(publication?.releases || []).map((release, index) => (
                                                <ProjectPublicationRelease
                                                    key={release._id}
                                                    ref={ref}
                                                    {...release}
                                                    index={index}
                                                />
                                            ))}
                                        </Box>
                                    </section>
                                )}
                            </Box>
                        ) : null}
                    </Box>
                </Box>

                {!!project && (
                    <Box className="pub-project-section">
                        <Box className="pub-project-inner">
                            <div className="footer-section">
                                <h5 className="footer-section-title">Project</h5>
                                <div
                                    className="project-card"
                                    role="button"
                                    tabIndex={0}
                                    onClick={() => navigate(`/projects/${project._id}`)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            navigate(`/projects/${project._id}`);
                                        }
                                    }}
                                >
                                    {project.avatar && (
                                        <img src={project.avatar} alt={project.name} className="project-avatar" />
                                    )}
                                    <div className="project-card-body">
                                        <div className="project-card-name">{project.name}</div>
                                        {project.desc && <div className="project-card-desc">{project.desc}</div>}
                                    </div>
                                    <div className="project-card-chevron">
                                        <ChevronRight size={16} />
                                    </div>
                                </div>
                            </div>
                        </Box>
                    </Box>
                )}

                <Box className="pub-footer">
                    <Box className="pub-footer-inner">
                        <div className="pub-footer-grid">
                            <div className="citation-license-row">
                                <div className="footer-section">
                                    <h5 className="footer-section-title">How to Cite</h5>
                                    {apaCitation ? (
                                        <div className="apa-citation-block">
                                            <p className="apa-citation-text">{apaCitation}</p>
                                            <Button
                                                size="small"
                                                variant="outlined"
                                                startIcon={<Copy size={14} />}
                                                onClick={handleCopyCitation}
                                            >
                                                Copy
                                            </Button>
                                        </div>
                                    ) : (
                                        <Typography variant="body2" color="text.secondary">
                                            No citation available.
                                        </Typography>
                                    )}
                                </div>

                                {publication?.license && (
                                    <div className="footer-section">
                                        <h5 className="footer-section-title">License</h5>
                                        <DisplayLicenseInfo licenseId={publication.license} />
                                    </div>
                                )}
                            </div>

                            <div>
                                {!!publication?.ontologyTopics?.length && (
                                    <div className="footer-section">
                                        <h5 className="footer-section-title">Topics &amp; Ontology Tags</h5>
                                        <p className="ontology-topics-description">
                                            Structured topics describing this publication&apos;s content, methods, and
                                            scope.
                                        </p>
                                        <div className="ontology-topics-grid">
                                            {publication.ontologyTopics.map((topic, index) => {
                                                const topicContent = (
                                                    <>
                                                        {topic.category && (
                                                            <span className="ontology-topic-category">
                                                                {topic.category}
                                                            </span>
                                                        )}
                                                        <span className="ontology-topic-label">{topic.label}</span>
                                                    </>
                                                );
                                                const topicKey = `${topic.id}-${index}`;
                                                const topicTitle = topic.description || topic.ontology || topic.label;
                                                return /^https?:\/\//i.test(topic.iri || '') ? (
                                                    <a
                                                        className="ontology-topic-pill"
                                                        href={topic.iri}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title={topicTitle}
                                                        key={topicKey}
                                                    >
                                                        {topicContent}
                                                        <ExternalLink size={12} aria-hidden="true" />
                                                    </a>
                                                ) : (
                                                    <span
                                                        className="ontology-topic-pill"
                                                        title={topicTitle}
                                                        key={topicKey}
                                                    >
                                                        {topicContent}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {!!dataSources.length && (
                                    <div className="footer-section">
                                        <h5 className="footer-section-title">Data Sources</h5>
                                        {dataSources.map((source, index) => (
                                            <div
                                                className="datasource-item"
                                                key={`${source?.path || 'source'}-${index}`}
                                            >
                                                <strong>{source?.path}</strong>
                                                <br />
                                                <small>{source?.dataset_description?.Name}</small>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {!!sortedRelatedPapers.length && (
                                    <div className="footer-section">
                                        <h5 className="footer-section-title">Related Articles</h5>
                                        {sortedRelatedPapers.slice(0, relatedPaperLimit).map((paper, index) => (
                                            <div
                                                className="datasource-item"
                                                key={`${paper._id || paper.doi || 'paper'}-${index}`}
                                            >
                                                <strong>{paper.title}</strong>
                                                <br />
                                                <small>{paper.venue}</small>
                                                {!!paper.doi && (
                                                    <>
                                                        <br />
                                                        <a
                                                            href={`https://doi.org/${paper.doi}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                        >
                                                            DOI: {paper.doi}
                                                        </a>
                                                    </>
                                                )}
                                            </div>
                                        ))}
                                        {relatedPaperLimit < sortedRelatedPapers.length && (
                                            <Button
                                                sx={{ mt: 1 }}
                                                size="small"
                                                variant="outlined"
                                                onClick={() => setRelatedPaperLimit(sortedRelatedPapers.length)}
                                            >
                                                Show More Related Articles
                                            </Button>
                                        )}
                                    </div>
                                )}

                                {!!publication?.readme && !currentGroup?.readme && (
                                    <div className="footer-section">
                                        <h5 className="footer-section-title">Publication Readme</h5>
                                        <Markdown markdown={publication.readme} />
                                    </div>
                                )}
                            </div>
                        </div>
                    </Box>
                </Box>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            {/* Hero Header Banner with S3 Dark Styling */}
            <Paper
                elevation={0}
                sx={{
                    background: 'linear-gradient(135deg, #071325 0%, #0b1a30 60%, #0f2545 100%)',
                    color: '#ffffff',
                    borderRadius: 2,
                    p: { xs: 2.5, md: 4 },
                    mb: 4,
                    position: 'relative',
                    overflow: 'hidden',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        justify: 'space-between',
                        alignItems: 'flex-start',
                        gap: 2,
                        flexWrap: 'wrap',
                    }}
                >
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                            variant="h4"
                            fontWeight="bold"
                            ref={publicationTitleRef}
                            sx={{
                                color: '#ffffff',
                                fontSize: { xs: '1.5rem', md: '2.1rem' },
                                lineHeight: 1.25,
                                mb: 2,
                                letterSpacing: '-0.02em',
                            }}
                        >
                            {publication?.name}
                        </Typography>

                        {!!publication?.desc && (
                            <ExpandableText
                                variant="body1"
                                sx={{
                                    color: 'rgba(255, 255, 255, 0.85)',
                                    lineHeight: 1.6,
                                    mb: 3,
                                    fontSize: { xs: '0.95rem', md: '1.05rem' },
                                }}
                                noOfLines={3}
                            >
                                {publication.desc}
                            </ExpandableText>
                        )}

                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 2 }}>
                            {date && (
                                <Chip
                                    size="small"
                                    label={`Created: ${date}`}
                                    sx={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.12)',
                                        color: '#ffffff',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        backdropFilter: 'blur(4px)',
                                        fontSize: '0.85rem',
                                        fontWeight: 500,
                                    }}
                                />
                            )}
                            {publication?.doi && (
                                <Chip
                                    size="small"
                                    label={`DOI: ${publication.doi}`}
                                    component="a"
                                    href={`https://doi.org/${publication.doi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    clickable
                                    sx={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.12)',
                                        color: '#ffffff',
                                        border: '1px solid rgba(255, 255, 255, 0.2)',
                                        backdropFilter: 'blur(4px)',
                                        fontSize: '0.85rem',
                                        fontWeight: 500,
                                        '&:hover': {
                                            backgroundColor: 'rgba(255, 255, 255, 0.22)',
                                        },
                                    }}
                                />
                            )}
                            {(publication?.tags || []).map((tag, index) => (
                                <Chip
                                    key={index}
                                    size="small"
                                    label={tag}
                                    sx={{
                                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                                        color: 'rgba(255, 255, 255, 0.9)',
                                        border: '1px solid rgba(255, 255, 255, 0.15)',
                                        fontSize: '0.8rem',
                                    }}
                                />
                            ))}
                        </Box>
                    </Box>

                    {!!resolvedProjectId && (
                        <Button
                            component={Link}
                            to={`/publications/${publication?._id || publicationId}/edit`}
                            variant="outlined"
                            startIcon={<Edit size={16} />}
                            sx={{
                                flexShrink: 0,
                                color: '#ffffff',
                                borderColor: 'rgba(255, 255, 255, 0.4)',
                                '&:hover': {
                                    borderColor: '#ffffff',
                                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                                },
                                borderRadius: 1.5,
                                textTransform: 'none',
                                px: 2,
                                py: 0.75,
                            }}
                        >
                            Edit Publication
                        </Button>
                    )}
                </Box>
            </Paper>

            <Stack spacing={4} sx={{ maxWidth: '100%' }}>
                {/* Citations Section */}
                <PageSection title="Citations" accent="datatypes">
                    {publication?.doi ? (
                        <Box
                            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 2 }}
                        >
                            <Citation doi={publication.doi} />
                            <CopyButtonCitation doi={publication.doi} />
                        </Box>
                    ) : (
                        <Typography variant="body2" color="warning.main">
                            No citation available
                        </Typography>
                    )}
                </PageSection>

                {/* Authors Section */}
                <PageSection title="Authors" accent="datatypes">
                    {(publication?.authors || []).length === 0 ? (
                        <Typography variant="body2" color="warning.main">
                            No authors specified
                        </Typography>
                    ) : (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                            {((publication?.authors || []) as any[]).map((author, index) => {
                                const key =
                                    typeof author === 'object' && author !== null
                                        ? author._id || author.sub || author.id || author.name || index
                                        : author;
                                return (
                                    <AvatarProfileProjectUser
                                        key={String(key)}
                                        userId={author}
                                        displayName="fullname"
                                    />
                                );
                            })}
                        </Box>
                    )}
                </PageSection>

                {/* Contributors Section */}
                {(publication?.contributors || []).length > 0 && (
                    <PageSection title="Contributors" accent="datatypes">
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                            {((publication?.contributors || []) as any[]).map((contributor, index) => {
                                const key =
                                    typeof contributor === 'object' && contributor !== null
                                        ? contributor._id ||
                                          contributor.sub ||
                                          contributor.id ||
                                          contributor.name ||
                                          index
                                        : contributor;
                                return (
                                    <AvatarProfileProjectUser
                                        key={String(key)}
                                        userId={contributor}
                                        displayName="fullname"
                                    />
                                );
                            })}
                        </Box>
                    </PageSection>
                )}

                {/* Funding Sources Section */}
                {(publication?.fundings || []).length > 0 && (
                    <PageSection title="Funding Sources" accent="datatypes">
                        <Stack spacing={1}>
                            {(publication?.fundings || []).map(({ id, _id, funder }, index) => (
                                <Paper
                                    key={_id || index}
                                    variant="outlined"
                                    sx={{ p: 1.5, display: 'flex', alignItems: 'center', gap: 2 }}
                                >
                                    <Typography
                                        variant="subtitle2"
                                        fontWeight="bold"
                                        sx={{ width: 160, flexShrink: 0 }}
                                    >
                                        {funder}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        {id}
                                    </Typography>
                                </Paper>
                            ))}
                        </Stack>
                    </PageSection>
                )}

                {/* Readme Section */}
                {publication?.readme && (
                    <PageSection title="ReadMe" accent="datatypes">
                        <Paper variant="outlined" sx={{ p: 2 }}>
                            <Markdown markdown={publication.readme} />
                        </Paper>
                    </PageSection>
                )}

                {/* Releases Section */}
                <PageSection title="Releases" accent="datatypes">
                    {(publication?.releases || []).length === 0 ? (
                        <Typography variant="body2" color="warning.main">
                            No releases available
                        </Typography>
                    ) : (
                        (publication?.releases || []).map((release, index) => (
                            <ProjectPublicationRelease key={release._id} ref={ref} {...release} index={index} />
                        ))
                    )}
                </PageSection>

                {/* License Section */}
                {publication?.license && (
                    <PageSection title="License" accent="datatypes">
                        <DisplayLicenseInfo licenseId={publication.license} />
                    </PageSection>
                )}
            </Stack>
        </Box>
    );
}

export default ProjectPublication;
