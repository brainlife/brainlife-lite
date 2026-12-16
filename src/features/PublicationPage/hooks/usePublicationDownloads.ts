import { useCallback, useEffect, useRef, useState } from 'react';
import {
    downloadCollection,
    downloadPath,
    getDirectoryPicker,
    type DownloadEntry,
    type DownloadLevel,
} from '@/domains/publication/publicationDownloads';
import { signedPublicationDownloadUrl } from '@/domains/publication/publicationStorage';
import { joinS3Url, normalizePrefix, type BrowserItem } from '@/domains/publication/publicationStorage.helpers';

export interface PendingDownload {
    entries: DownloadEntry[];
    name: string;
    key: string;
}

export interface UsePublicationDownloadsOptions {
    publicationId?: string;
    bucketName?: string;
    rootPrefix?: string;
    groupId?: string;
    groupIndex?: number;
    loadLevel: (prefix: string, signal?: AbortSignal) => Promise<DownloadLevel>;
}

function messageFromResponse(caught: unknown): string {
    return typeof caught === 'object' &&
        caught !== null &&
        'response' in caught &&
        typeof caught.response === 'object' &&
        caught.response !== null &&
        'data' in caught.response &&
        typeof caught.response.data === 'object' &&
        caught.response.data !== null &&
        'message' in caught.response.data &&
        typeof caught.response.data.message === 'string'
        ? caught.response.data.message
        : 'This file could not be downloaded. Please try again.';
}

export function usePublicationDownloads({
    publicationId,
    bucketName,
    rootPrefix,
    groupId,
    groupIndex = 0,
    loadLevel,
}: UsePublicationDownloadsOptions) {
    const [downloadingKeys, setDownloadingKeys] = useState<Set<string>>(() => new Set());
    const [downloadError, setDownloadError] = useState<string | null>(null);
    const [collectionStatus, setCollectionStatus] = useState('');
    const [collectionKey, setCollectionKey] = useState<string | null>(null);
    const [pendingDownload, setPendingDownload] = useState<PendingDownload | null>(null);
    const [pickerError, setPickerError] = useState('');
    const collectionController = useRef<AbortController | null>(null);
    useEffect(() => () => collectionController.current?.abort(), []);
    const normalizedPrefix = normalizePrefix(rootPrefix);

    const resolveDirectDownloadUrl = (item: DownloadEntry) => {
        if (publicationId) return undefined;
        if (item.url) return item.url;
        if (!bucketName) return undefined;
        const key =
            normalizedPrefix && item.key.startsWith(normalizedPrefix) ? item.key : `${normalizedPrefix}${item.key}`;
        return joinS3Url(bucketName, key);
    };

    const getDownloadUrl = async (item: DownloadEntry, signal?: AbortSignal) => {
        const directUrl = resolveDirectDownloadUrl(item);
        if (directUrl) return directUrl;
        if (!publicationId) throw new Error('No download URL is available.');
        return signedPublicationDownloadUrl(publicationId, { groupId, groupIndex }, item.key, signal);
    };

    const copyPath = useCallback(
        async (item: DownloadEntry): Promise<boolean> => {
            try {
                await navigator.clipboard.writeText(downloadPath(item.key, bucketName, rootPrefix));
                return true;
            } catch {
                return false;
            }
        },
        [bucketName, rootPrefix]
    );

    const startDownload = async (entries: DownloadEntry[], name: string, key: string, mode: 'folder' | 'zip') => {
        if (collectionController.current) return;
        const controller = new AbortController();
        collectionController.current = controller;
        setCollectionKey(key);
        setDownloadError(null);
        setPickerError('');
        setCollectionStatus('Preparing download…');
        let savingToDirectory = false;
        try {
            // Open the picker while the click still has browser user activation.
            const picker = mode === 'folder' ? getDirectoryPicker() : undefined;
            const directory = picker
                ? await picker.call(window, {
                      mode: 'readwrite',
                      id: 'publication-downloads',
                      startIn: 'downloads',
                  })
                : undefined;
            controller.signal.throwIfAborted();
            savingToDirectory = !!directory;
            setPendingDownload(null);
            await downloadCollection({
                entries,
                name,
                directory,
                loadLevel,
                getUrl: getDownloadUrl,
                signal: controller.signal,
                onProgress: setCollectionStatus,
            });
        } catch (caught) {
            const cancelled =
                controller.signal.aborted || (caught instanceof DOMException && caught.name === 'AbortError');
            if (mode === 'folder' && !savingToDirectory && !controller.signal.aborted) {
                // Browsers also report rejected directory selections as AbortError.
                setCollectionStatus('');
                setPickerError(
                    'No folder was selected. Create or select a subfolder such as Downloads/Brainlife, then try again. You can also download a ZIP for datasets up to 256 MB.'
                );
                return;
            }
            setCollectionStatus(cancelled ? 'Download cancelled.' : '');
            if (!cancelled) {
                setDownloadError(caught instanceof Error ? caught.message : 'The download failed. Please try again.');
            }
            if (savingToDirectory) {
                setCollectionStatus(
                    `${cancelled ? 'Download cancelled.' : 'Download incomplete.'} Files already saved remain in the destination folder.`
                );
            }
        } finally {
            collectionController.current = null;
            setCollectionKey(null);
        }
    };

    const downloadEntries = (entries: DownloadEntry[], name: string, key: string) => {
        if (collectionController.current) return;
        if (getDirectoryPicker()) {
            setPickerError('');
            setPendingDownload({ entries, name, key });
        } else {
            void startDownload(entries, name, key, 'zip');
        }
    };

    const startPendingDownload = (mode: 'folder' | 'zip') => {
        if (pendingDownload)
            void startDownload(pendingDownload.entries, pendingDownload.name, pendingDownload.key, mode);
    };

    const downloadItem = async (item: BrowserItem) => {
        const directUrl = resolveDirectDownloadUrl(item);
        if (directUrl) {
            window.open(directUrl, '_blank', 'noopener,noreferrer');
            return;
        }
        if (!publicationId) return;

        setDownloadError(null);
        setDownloadingKeys((current) => new Set(current).add(item.key));
        try {
            const url = await getDownloadUrl(item);
            window.open(url, '_blank', 'noopener');
        } catch (caught) {
            setDownloadError(messageFromResponse(caught));
        } finally {
            setDownloadingKeys((current) => {
                const next = new Set(current);
                next.delete(item.key);
                return next;
            });
        }
    };

    const cancelDownload = () => collectionController.current?.abort();

    return {
        downloadingKeys,
        collectionKey,
        collectionStatus,
        pendingDownload,
        pickerError,
        downloadError,
        copyPath,
        downloadEntries,
        downloadItem,
        startPendingDownload,
        dismissPendingDownload: () => setPendingDownload(null),
        cancelDownload,
    };
}
