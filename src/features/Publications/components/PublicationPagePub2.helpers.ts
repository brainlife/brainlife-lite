import type {
    IPublicationDetailGroup,
    IPublicationGroupInteractiveVisualization,
} from '@/domains/publication/Publication.model';

export type VizTabId = 'images' | `viewer-${number}`;

export function getViewerLinks(group: IPublicationDetailGroup | undefined) {
    return (group?.viewerLinks || [])
        .map((viewerLink, index) => ({ ...viewerLink, index }))
        .filter((viewerLink) => !!viewerLink.url);
}

export function getPlaylistVideos(group: IPublicationDetailGroup | undefined) {
    return (group?.videoPlaylist || []).filter((movie) => movie.url);
}

export function getGroupPaths(group: IPublicationDetailGroup | undefined, subjectIndex: number) {
    const hasSubjectPaths = !!group?.subjects?.some((subject) => (subject.paths || []).length > 0);
    const subjectPaths = group?.subjects?.[subjectIndex]?.paths || [];
    return { hasSubjectPaths, groupPaths: hasSubjectPaths ? subjectPaths : group?.selectedPaths || [] };
}

export function isViewerLoadedOnPageOpen(
    visualization: IPublicationGroupInteractiveVisualization,
    isActivatedByClick: boolean
): boolean {
    return (
        visualization.autoload !== false ||
        visualization.viewer === 'neuroglancer' ||
        visualization.viewer === 'zarrview' ||
        isActivatedByClick
    );
}
