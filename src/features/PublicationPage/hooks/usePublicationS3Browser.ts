import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadPublicationS3Level } from '@/domains/publication/publicationStorage';
import {
    buildBreadcrumbs,
    buildRootEntries,
    compareByFolderThenName,
    findActiveRoot,
    parentFolder,
    type BrowserItem,
    type S3Level,
} from '@/domains/publication/publicationStorage.helpers';

export interface UsePublicationS3BrowserOptions {
    paths: unknown[];
    bucketName?: string;
    publicationId?: string;
    groupId?: string;
    groupIndex?: number;
    /** The subject view lists levels itself, so the folder browser stays idle. */
    isBrowsingDisabled: boolean;
}

export function usePublicationS3Browser({
    paths,
    bucketName,
    publicationId,
    groupId,
    groupIndex = 0,
    isBrowsingDisabled,
}: UsePublicationS3BrowserOptions) {
    const [currentFolder, setCurrentFolder] = useState('');
    const [items, setItems] = useState<BrowserItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const rootEntries = useMemo(() => buildRootEntries(paths), [paths]);
    const rootPrefixes = useMemo(
        () => rootEntries.filter((entry) => entry.isFolder).map((entry) => entry.key),
        [rootEntries]
    );
    const findActiveRootFor = useCallback((folder: string) => findActiveRoot(rootPrefixes, folder), [rootPrefixes]);

    const loadLevel = useCallback(
        (prefix: string, signal?: AbortSignal): Promise<S3Level> =>
            loadPublicationS3Level({
                publicationId,
                bucketName,
                group: { groupId, groupIndex },
                prefix,
                signal,
            }),
        [bucketName, groupId, groupIndex, publicationId]
    );

    useEffect(() => {
        setCurrentFolder('');
    }, [paths]);

    useEffect(() => {
        if (isBrowsingDisabled || (!bucketName && !publicationId) || !currentFolder) {
            setItems([]);
            setError(null);
            return;
        }

        let cancelled = false;
        const loadObjects = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const level = await loadLevel(currentFolder);
                const activeRoot = findActiveRootFor(currentFolder);
                const nextItems = [...level.folders, ...level.files]
                    .filter((item) => !!activeRoot && item.key.startsWith(activeRoot))
                    .sort(compareByFolderThenName);
                if (!cancelled) setItems(nextItems);
            } catch (caught) {
                if (!cancelled) {
                    setError(caught instanceof Error ? caught.message : 'Failed to load dataset files');
                    setItems([]);
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        void loadObjects();
        return () => {
            cancelled = true;
        };
    }, [bucketName, currentFolder, findActiveRootFor, isBrowsingDisabled, loadLevel, publicationId]);

    const breadcrumbs = useMemo(
        () => buildBreadcrumbs(currentFolder, rootEntries, findActiveRootFor(currentFolder)),
        [currentFolder, findActiveRootFor, rootEntries]
    );

    const handleGoUp = () => {
        setCurrentFolder(parentFolder(currentFolder, findActiveRootFor(currentFolder)));
    };

    return {
        rootEntries,
        loadLevel,
        currentFolder,
        setCurrentFolder,
        items,
        isLoading,
        error,
        breadcrumbs,
        handleGoUp,
    };
}
