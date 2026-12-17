import { useAuth } from '@/app/AuthContext';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import type { IPublicationDetail } from '@/domains/publication/Publication.model';
import { useSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import {
    buildApaCitation,
    getActivationKey,
    getContactLabel,
    getGroupPaths,
    getPlaylistVideos,
    getViewerLinks,
    publicationListsUser,
    type VizTabId,
} from '../components/PublicationPagePub2.helpers';

export function usePublicationPagePub2(publication: IPublicationDetail | null | undefined, resolvedProjectId?: string) {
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
    const [activeVizTab, setActiveVizTab] = useState<VizTabId>('images');
    const [activatedViewerTabs, setActivatedViewerTabs] = useState<Record<string, boolean>>({});
    const [ivizActivated, setIvizActivated] = useState<Record<string, boolean>>({});
    const [activePlaylistVideoIndex, setActivePlaylistVideoIndex] = useState(0);
    const [playlistVideoError, setPlaylistVideoError] = useState(false);

    const formattedCreateDate = useMemo(() => {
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

    const apaCitation = useMemo(() => {
        const authorNames = (currentGroup?.authors || []).map((author) => {
            if (typeof author === 'string') return author;
            return author?.name || getContactLabel(author);
        });
        return buildApaCitation({
            authorNames,
            createDate: publication?.create_date,
            title: publication?.name,
            doi: publication?.doi,
        });
    }, [currentGroup?.authors, publication?.create_date, publication?.doi, publication?.name]);

    const currentSubject = currentGroup?.subjects?.[activeSubjectView];
    const { hasSubjectPaths, groupPaths } = getGroupPaths(currentGroup, activeSubjectView);
    const hasImageVisualizations = !!currentGroup?.visualizations?.some((visualization) => visualization.url);
    const viewerLinks = useMemo(() => getViewerLinks(currentGroup), [currentGroup]);
    const hasViewerLinks = viewerLinks.length > 0;
    const hasVizContent = hasImageVisualizations || hasViewerLinks;
    const playlistVideos = getPlaylistVideos(currentGroup);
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

    const handleReadmeToggle = () => setReadmeExpanded((prev) => !prev);
    const handleUsageNotesToggle = () => setUsageNotesExpanded((prev) => !prev);
    const handlePlaylistVideoSelect = (index: number) => {
        setActivePlaylistVideoIndex(index);
        setPlaylistVideoError(false);
    };
    const handlePlaylistVideoError = () => setPlaylistVideoError(true);
    const handleViewerTabActivate = (activationKey: string) =>
        setActivatedViewerTabs((prev) => ({ ...prev, [activationKey]: true }));
    const handleInteractiveViewerActivate = (activationKey: string) =>
        setIvizActivated((prev) => ({ ...prev, [activationKey]: true }));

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
                [getActivationKey(activeGroupTab, viewerLinks[0].index)]: true,
            }));
            return;
        }

        setActiveVizTab('images');
    }, [activeGroupTab, currentGroup, hasImageVisualizations, viewerLinks]);

    return {
        isOwner,
        publicationsListPath,
        canEdit,
        formattedCreateDate,
        groups,
        currentGroup,
        heroBannerUrl,
        apaCitation,
        handleCopyCitation,
        activeGroupTab,
        handleGroupTabSelect: setActiveGroupTab,
        readmeExpanded,
        handleReadmeToggle,
        activeSubjectView,
        handleSubjectSelect: setActiveSubjectView,
        usageNotesExpanded,
        handleUsageNotesToggle,
        activeVizTab,
        handleVizTabSelect: setActiveVizTab,
        activatedViewerTabs,
        handleViewerTabActivate,
        ivizActivated,
        handleInteractiveViewerActivate,
        activePlaylistVideoIndex,
        handlePlaylistVideoSelect,
        playlistVideoError,
        handlePlaylistVideoError,
        currentSubject,
        hasSubjectPaths,
        groupPaths,
        hasImageVisualizations,
        viewerLinks,
        hasVizContent,
        playlistVideos,
        hasInteractiveVisualizations,
    };
}
