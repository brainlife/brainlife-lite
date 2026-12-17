import { useAuth } from '@/app/AuthContext';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { resolveBannerImageUrl } from '@/domains/publication/Publication.helpers';
import type { IPublicationDetail } from '@/domains/publication/Publication.model';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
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
    const [selectedVizTab, setSelectedVizTab] = useState<VizTabId | null>(null);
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

    const resetGroupView = () => {
        setReadmeExpanded(false);
        setActiveSubjectView(0);
        setUsageNotesExpanded(false);
        setSelectedVizTab(null);
        setActivePlaylistVideoIndex(0);
        setPlaylistVideoError(false);
    };

    const [shownPublicationId, setShownPublicationId] = useState(publication?._id);
    if (publication?._id !== shownPublicationId) {
        setShownPublicationId(publication?._id);
        setActiveGroupTab(0);
        resetGroupView();
        setActivatedViewerTabs({});
        setIvizActivated({});
    }

    const handleGroupTabSelect = (groupIndex: number) => {
        if (groupIndex === activeGroupTab) return;
        setActiveGroupTab(groupIndex);
        resetGroupView();
    };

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

    const defaultViewerIndex = !hasImageVisualizations && viewerLinks.length > 0 ? viewerLinks[0].index : null;
    const activeVizTab: VizTabId =
        selectedVizTab ?? (defaultViewerIndex === null ? 'images' : `viewer-${defaultViewerIndex}`);
    const activatedViewerTabsWithDefault = useMemo(
        () =>
            defaultViewerIndex === null
                ? activatedViewerTabs
                : { ...activatedViewerTabs, [getActivationKey(activeGroupTab, defaultViewerIndex)]: true },
        [activatedViewerTabs, activeGroupTab, defaultViewerIndex]
    );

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
        handleGroupTabSelect,
        readmeExpanded,
        handleReadmeToggle,
        activeSubjectView,
        handleSubjectSelect: setActiveSubjectView,
        usageNotesExpanded,
        handleUsageNotesToggle,
        activeVizTab,
        handleVizTabSelect: setSelectedVizTab,
        activatedViewerTabs: activatedViewerTabsWithDefault,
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
