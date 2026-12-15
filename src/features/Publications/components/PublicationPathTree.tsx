import {
    fetchDatasetCohortsByIds,
    fetchDatasetMetadataByIds,
    type DatasetMetadata,
} from '@/domains/dataset/datasetMetadata';
import { listPublicationS3Level, signedPublicationDownloadUrl } from '@/domains/publication/publicationStorage';
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
} from '@mui/material';
import { ChevronDown, ChevronRight, Copy, Download, File, Folder, Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as pb from '@/ui/pathBrowser.consts';
import * as treeSx from './PublicationPathTree.consts';
import { canonicalCohortName, cohortBadgeSx, cohortChipSx, datatypePillSx } from './PublicationPathTree.helpers';
import { DownloadEntry, downloadCollection, downloadPath, getDirectoryPicker } from './publicationDownloads';

interface PublicationPathTreeProps {
    paths: unknown[];
    emptyMessage?: string;
    bucketName?: string;
    rootPrefix?: string;
    publicationId?: string;
    groupId?: string;
    groupIndex?: number;
    groupBySubject?: boolean;
    cohortRestrict?: boolean;
    allowedCohorts?: string[];
    subjectLabel?: string;
}

interface BrowserItem {
    name: string;
    key: string;
    isFile: boolean;
    isFolder: boolean;
    size?: number;
    lastModified?: string;
    url?: string;
}

interface RootEntry {
    name: string;
    key: string;
    isFolder: boolean;
    url?: string;
}

interface SubjectDataset extends RootEntry {
    datasetId: string;
}

interface SubjectFile extends BrowserItem {
    datasetId: string;
    datatype?: string;
    datatypeTags?: string[];
}

interface S3Level {
    folders: BrowserItem[];
    files: BrowserItem[];
    isTruncated?: boolean;
    nextContinuationToken?: string;
}

const DATASET_ID_PATTERN = /(?:^|\/)([0-9a-fA-F]{24})\/?$/;
const COHORT_ORDER = ['HCP', 'CamCAN', 'PING'];
const EMPTY_COHORTS: string[] = [];

function sortCohorts(cohorts: string[]): string[] {
    return [...cohorts].sort((left, right) => {
        const leftIndex = COHORT_ORDER.indexOf(canonicalCohortName(left));
        const rightIndex = COHORT_ORDER.indexOf(canonicalCohortName(right));
        if (leftIndex === -1 && rightIndex === -1) return left.localeCompare(right);
        if (leftIndex === -1) return 1;
        if (rightIndex === -1) return -1;
        return leftIndex - rightIndex;
    });
}

function datatypeLabel(datatype: string): string {
    return datatype.split('/').filter(Boolean).pop()?.toUpperCase() || datatype.toUpperCase();
}

function datatypeTitle(datatype: string, tags?: string[]): string {
    return `Datatype: ${datatype}${tags?.length ? ` (${tags.join(', ')})` : ''}`;
}

function normalizeKey(key: string): string {
    return key.trim().replace(/^\/+/, '');
}

function ensureTrailingSlash(key: string): string {
    return key.endsWith('/') ? key : `${key}/`;
}

function coerceRootEntry(rawPath: unknown): RootEntry | null {
    if (typeof rawPath === 'string') {
        const normalized = normalizeKey(rawPath);
        if (!normalized) return null;
        const isFolder = normalized.endsWith('/') || !normalized.split('/').pop()?.includes('.');
        const key = isFolder ? ensureTrailingSlash(normalized) : normalized;
        return {
            name: key.replace(/\/$/, '').split('/').pop() || key,
            key,
            isFolder,
        };
    }
    if (!rawPath || typeof rawPath !== 'object') return null;

    const candidate = rawPath as {
        path?: unknown;
        key?: unknown;
        name?: unknown;
        isFolder?: unknown;
        url?: unknown;
        downloadUrl?: unknown;
        download_url?: unknown;
    };
    const keyValue =
        (typeof candidate.path === 'string' && candidate.path) ||
        (typeof candidate.key === 'string' && candidate.key) ||
        '';
    const normalizedKey = normalizeKey(keyValue);
    if (!normalizedKey) return null;

    const explicitFolder = typeof candidate.isFolder === 'boolean' ? candidate.isFolder : undefined;
    const isFolder =
        explicitFolder !== undefined
            ? explicitFolder
            : normalizedKey.endsWith('/') || !normalizedKey.split('/').pop()?.includes('.');
    const key = isFolder ? ensureTrailingSlash(normalizedKey) : normalizedKey;
    const directUrl =
        (typeof candidate.downloadUrl === 'string' && candidate.downloadUrl) ||
        (typeof candidate.download_url === 'string' && candidate.download_url) ||
        (typeof candidate.url === 'string' && /^https?:\/\//.test(candidate.url) && candidate.url) ||
        undefined;

    return {
        name: (typeof candidate.name === 'string' && candidate.name) || key.replace(/\/$/, '').split('/').pop() || key,
        key,
        isFolder,
        url: directUrl,
    };
}

function joinS3Url(bucketName: string, key: string): string {
    const encodedKey = key
        .split('/')
        .filter(Boolean)
        .map((segment) => encodeURIComponent(segment))
        .join('/');
    return `https://${bucketName}.s3.amazonaws.com/${encodedKey}`;
}

function normalizePrefix(prefix?: string): string {
    if (!prefix) return '';
    return ensureTrailingSlash(normalizeKey(prefix));
}

function datasetIdFromKey(key: string): string | undefined {
    return key.match(DATASET_ID_PATTERN)?.[1];
}

function parseS3Level(xmlText: string, currentPath: string): S3Level {
    const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
    const xmlError = xml.querySelector('Error > Message')?.textContent;
    if (xmlError) throw new Error(xmlError);
    if (xml.querySelector('parsererror')) throw new Error('Invalid S3 listing response.');

    const folders: BrowserItem[] = [];
    const files: BrowserItem[] = [];
    xml.querySelectorAll('CommonPrefixes').forEach((element) => {
        const prefix = element.querySelector('Prefix')?.textContent || '';
        if (!prefix || prefix === currentPath) return;
        const name = prefix.slice(currentPath.length).replace(/\/$/, '');
        if (name) folders.push({ name, key: prefix, isFile: false, isFolder: true });
    });
    xml.querySelectorAll('Contents').forEach((element) => {
        const key = element.querySelector('Key')?.textContent || '';
        if (!key || key === currentPath || key.endsWith('/')) return;
        const name = key.slice(currentPath.length);
        if (!name || name.includes('/')) return;
        files.push({
            name,
            key,
            isFile: true,
            isFolder: false,
            size: Number(element.querySelector('Size')?.textContent || 0),
            lastModified: element.querySelector('LastModified')?.textContent || undefined,
        });
    });
    return {
        folders,
        files,
        isTruncated: xml.querySelector('IsTruncated')?.textContent === 'true',
        nextContinuationToken: xml.querySelector('NextContinuationToken')?.textContent || undefined,
    };
}

function formatSize(size?: number): string {
    if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) return '';
    if (size === 0) return '0 B';

    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    const exponent = Math.min(Math.floor(Math.log(size) / Math.log(1024)), units.length - 1);
    const value = size / 1024 ** exponent;
    return `${value.toFixed(value >= 10 ? 1 : 2)} ${units[exponent]}`;
}

function formatCount(count: number, singular: string): string {
    return `${count} ${singular}${count === 1 ? '' : 's'}`;
}

function PublicationPathTree({
    paths,
    emptyMessage = 'No dataset files configured.',
    bucketName,
    rootPrefix,
    publicationId,
    groupId,
    groupIndex = 0,
    groupBySubject = false,
    cohortRestrict = false,
    allowedCohorts = EMPTY_COHORTS,
    subjectLabel,
}: PublicationPathTreeProps) {
    const { enqueueSnackbar } = useSnackbar();
    const [currentFolder, setCurrentFolder] = useState('');
    const [items, setItems] = useState<BrowserItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState('');
    const [subjectDatasets, setSubjectDatasets] = useState<SubjectDataset[]>([]);
    const [datasetMetadata, setDatasetMetadata] = useState<Record<string, DatasetMetadata>>({});
    const [cohortMap, setCohortMap] = useState<Record<string, string>>({});
    const [selectedCohorts, setSelectedCohorts] = useState<string[] | null>(null);
    const [expandedSubjects, setExpandedSubjects] = useState<Record<string, boolean>>({});
    const [subjectFiles, setSubjectFiles] = useState<Record<string, SubjectFile[]>>({});
    const [loadingSubjects, setLoadingSubjects] = useState(false);
    const [loadingSubjectFiles, setLoadingSubjectFiles] = useState<Record<string, boolean>>({});
    const [subjectError, setSubjectError] = useState<string | null>(null);
    const [downloadingKeys, setDownloadingKeys] = useState<Set<string>>(() => new Set());
    const [downloadError, setDownloadError] = useState<string | null>(null);
    const [collectionStatus, setCollectionStatus] = useState('');
    const [collectionKey, setCollectionKey] = useState<string | null>(null);
    const [pendingDownload, setPendingDownload] = useState<{
        entries: DownloadEntry[];
        name: string;
        key: string;
    } | null>(null);
    const [pickerError, setPickerError] = useState('');
    const collectionController = useRef<AbortController | null>(null);
    useEffect(() => () => collectionController.current?.abort(), []);
    const normalizedPrefix = useMemo(() => normalizePrefix(rootPrefix), [rootPrefix]);
    const rootEntries = useMemo(() => {
        const deduplicated = new Map<string, RootEntry>();
        paths.forEach((pathCandidate) => {
            const entry = coerceRootEntry(pathCandidate);
            if (entry && !deduplicated.has(entry.key)) deduplicated.set(entry.key, entry);
        });
        return Array.from(deduplicated.values()).sort((left, right) => {
            if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
            return left.name.localeCompare(right.name);
        });
    }, [paths]);

    const selectedRootPrefixes = useMemo(
        () => rootEntries.filter((entry) => entry.isFolder).map((entry) => entry.key),
        [rootEntries]
    );
    const findActiveRoot = useCallback(
        (folder: string) =>
            selectedRootPrefixes
                .filter((prefix) => folder.startsWith(prefix))
                .sort((left, right) => right.length - left.length)[0],
        [selectedRootPrefixes]
    );

    const loadLevel = useCallback(
        async (prefix: string, signal?: AbortSignal): Promise<S3Level> => {
            const result: S3Level = { folders: [], files: [] };
            let continuationToken: string | undefined;
            const seenTokens = new Set<string>();
            do {
                let level: S3Level;
                if (publicationId) {
                    const listing = await listPublicationS3Level(
                        publicationId,
                        { groupId, groupIndex },
                        prefix,
                        continuationToken,
                        signal
                    );
                    level = {
                        ...listing,
                        folders: (listing.folders || []).map((folder) => ({
                            ...folder,
                            isFile: false,
                            isFolder: true,
                        })),
                        files: (listing.files || []).map((file) => ({
                            ...file,
                            isFile: true,
                            isFolder: false,
                        })),
                    };
                } else {
                    if (!bucketName) return { folders: [], files: [] };
                    const url = `https://${bucketName}.s3.amazonaws.com/?list-type=2&prefix=${encodeURIComponent(prefix)}&delimiter=/${continuationToken ? `&continuation-token=${encodeURIComponent(continuationToken)}` : ''}`;
                    const response = await fetch(url, { signal });
                    if (!response.ok) throw new Error(`Failed to load S3 objects (${response.status})`);
                    level = parseS3Level(await response.text(), prefix);
                }
                result.folders.push(...level.folders);
                result.files.push(...level.files);
                continuationToken = level.isTruncated ? level.nextContinuationToken : undefined;
                if (level.isTruncated && (!continuationToken || seenTokens.has(continuationToken))) {
                    throw new Error('The file listing is incomplete. Please try again.');
                }
                if (continuationToken) seenTokens.add(continuationToken);
            } while (continuationToken);
            return result;
        },
        [bucketName, groupId, groupIndex, publicationId]
    );

    useEffect(() => {
        setCurrentFolder('');
        setExpandedSubjects({});
        setSubjectFiles({});
    }, [paths]);

    useEffect(() => {
        setSelectedCohorts(null);
        setExpandedSubjects({});
        setSubjectFiles({});
    }, [allowedCohorts, cohortRestrict]);

    useEffect(() => {
        if (groupBySubject || (!bucketName && !publicationId) || !currentFolder) {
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
                const activeRoot = findActiveRoot(currentFolder);
                const nextItems = [...level.folders, ...level.files]
                    .filter((item) => !!activeRoot && item.key.startsWith(activeRoot))
                    .sort((left, right) => {
                        if (left.isFolder !== right.isFolder) return left.isFolder ? -1 : 1;
                        return left.name.localeCompare(right.name);
                    });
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
    }, [bucketName, currentFolder, findActiveRoot, groupBySubject, loadLevel, publicationId]);

    useEffect(() => {
        if (!groupBySubject || rootEntries.length === 0) {
            setSubjectDatasets([]);
            setDatasetMetadata({});
            setSubjectError(null);
            return;
        }

        let cancelled = false;
        const discoverSubjects = async () => {
            setLoadingSubjects(true);
            setSubjectError(null);
            const discovered = new Map<string, SubjectDataset>();
            try {
                const queue = rootEntries.filter((entry) => entry.isFolder).map((entry) => ({ entry, depth: 0 }));
                while (queue.length > 0 && !cancelled) {
                    const batch = queue.splice(0, 12);
                    await Promise.all(
                        batch.map(async ({ entry, depth }) => {
                            const datasetId = datasetIdFromKey(entry.key);
                            if (datasetId) {
                                discovered.set(datasetId, { ...entry, datasetId });
                                return;
                            }
                            if (depth >= 3) return;
                            const level = await loadLevel(entry.key);
                            level.folders.forEach((folder) => queue.push({ entry: folder, depth: depth + 1 }));
                        })
                    );
                }

                if (cancelled) return;
                const datasets = Array.from(discovered.values());
                setSubjectDatasets(datasets);
                const metadata: Record<string, DatasetMetadata> = {};
                const cohorts: Record<string, string> = {};
                const datasetIds = datasets.map((dataset) => dataset.datasetId);
                for (let offset = 0; offset < datasetIds.length; offset += 2000) {
                    const chunk = datasetIds.slice(offset, offset + 2000);
                    const [metadataResult, cohortResult] = await Promise.allSettled([
                        fetchDatasetMetadataByIds(chunk),
                        fetchDatasetCohortsByIds(chunk),
                    ]);
                    if (metadataResult.status === 'fulfilled') {
                        const byDataset = metadataResult.value;
                        Object.assign(metadata, byDataset);
                        Object.entries(byDataset).forEach(([datasetId, dataset]) => {
                            if (dataset.cohort) cohorts[datasetId] = canonicalCohortName(dataset.cohort);
                        });
                    } else {
                        throw metadataResult.reason;
                    }
                    if (cohortResult.status === 'fulfilled') {
                        Object.entries(cohortResult.value).forEach(([datasetId, cohort]) => {
                            cohorts[datasetId] = canonicalCohortName(cohort);
                        });
                    }
                }
                if (!cancelled) {
                    setDatasetMetadata(metadata);
                    setCohortMap(cohorts);
                }
            } catch (caught) {
                if (!cancelled) {
                    setSubjectDatasets(Array.from(discovered.values()));
                    setSubjectError(caught instanceof Error ? caught.message : 'Subject metadata could not be loaded.');
                }
            } finally {
                if (!cancelled) setLoadingSubjects(false);
            }
        };

        void discoverSubjects();
        return () => {
            cancelled = true;
        };
    }, [groupBySubject, loadLevel, rootEntries]);

    const availableCohorts = useMemo(() => {
        const configured = cohortRestrict ? new Set(allowedCohorts.map(canonicalCohortName)) : null;
        return sortCohorts(
            Array.from(
                new Set(
                    subjectDatasets
                        .map((dataset) => cohortMap[dataset.datasetId])
                        .filter((cohort): cohort is string => !!cohort && (!configured || configured.has(cohort)))
                )
            )
        );
    }, [allowedCohorts, cohortMap, cohortRestrict, subjectDatasets]);

    const activeCohorts = useMemo(
        () => new Set(selectedCohorts ?? availableCohorts),
        [availableCohorts, selectedCohorts]
    );

    const datasetsBySubject = useMemo(() => {
        const grouped = new Map<string, SubjectDataset[]>();
        subjectDatasets.forEach((dataset) => {
            const cohort = cohortMap[dataset.datasetId];
            if (cohortRestrict && !cohort) return;
            if (cohort && !activeCohorts.has(cohort)) return;
            const subject = datasetMetadata[dataset.datasetId]?.subject || '(unknown)';
            grouped.set(subject, [...(grouped.get(subject) || []), dataset]);
        });
        return Array.from(grouped.entries()).sort(([left], [right]) =>
            left.localeCompare(right, undefined, { numeric: true })
        );
    }, [activeCohorts, cohortMap, cohortRestrict, datasetMetadata, subjectDatasets]);

    const loadFilesForSubject = async (subject: string, datasets: SubjectDataset[]) => {
        if (subjectFiles[subject] || loadingSubjectFiles[subject]) return;
        setLoadingSubjectFiles((current) => ({ ...current, [subject]: true }));
        try {
            const files: SubjectFile[] = [];
            const queue = datasets.map((dataset) => ({
                prefix: dataset.key,
                datasetId: dataset.datasetId,
                depth: 0,
            }));
            while (queue.length > 0) {
                const batch = queue.splice(0, 12);
                await Promise.all(
                    batch.map(async ({ prefix, datasetId, depth }) => {
                        if (depth > 6) return;
                        const level = await loadLevel(prefix);
                        const metadata = datasetMetadata[datasetId];
                        level.files.forEach((file) =>
                            files.push({
                                ...file,
                                datasetId,
                                datatype: metadata?.datatype,
                                datatypeTags: metadata?.datatype_tags,
                            })
                        );
                        level.folders.forEach((folder) =>
                            queue.push({ prefix: folder.key, datasetId, depth: depth + 1 })
                        );
                    })
                );
            }
            files.sort((left, right) => {
                const datatypeOrder = (left.datatype || '\uffff').localeCompare(right.datatype || '\uffff');
                return datatypeOrder || left.name.localeCompare(right.name);
            });
            setSubjectFiles((current) => ({ ...current, [subject]: files }));
        } catch (caught) {
            setSubjectError(caught instanceof Error ? caught.message : `Files for subject ${subject} could not load.`);
        } finally {
            setLoadingSubjectFiles((current) => ({ ...current, [subject]: false }));
        }
    };

    const toggleSubject = (subject: string, datasets: SubjectDataset[]) => {
        const willExpand = !expandedSubjects[subject];
        setExpandedSubjects((current) => ({ ...current, [subject]: willExpand }));
        if (willExpand) void loadFilesForSubject(subject, datasets);
    };

    const toggleCohort = (cohort: string) => {
        const current = selectedCohorts ?? availableCohorts;
        const next = current.includes(cohort)
            ? current.filter((candidate) => candidate !== cohort)
            : [...current, cohort];
        setSelectedCohorts(sortCohorts(next));
        setExpandedSubjects({});
        setSubjectFiles({});
    };

    const rootItems = useMemo<BrowserItem[]>(
        () =>
            rootEntries.map((entry) => ({
                name: entry.name,
                key: entry.key,
                isFile: !entry.isFolder,
                isFolder: entry.isFolder,
                url: entry.url,
            })),
        [rootEntries]
    );
    const visibleItems = useMemo(() => {
        const sourceItems = currentFolder ? items : rootItems;
        return sourceItems.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
    }, [currentFolder, items, rootItems, search]);
    const breadcrumbs = useMemo(() => {
        if (!currentFolder) return [] as Array<{ label: string; path: string }>;
        const activeRoot = findActiveRoot(currentFolder);
        if (!activeRoot) return [];

        const rootLabel = rootEntries.find((entry) => entry.key === activeRoot)?.name || activeRoot;
        const relative = currentFolder.slice(activeRoot.length).replace(/\/$/, '');
        const crumbs = [{ label: rootLabel, path: activeRoot }];
        let running = activeRoot;
        relative
            .split('/')
            .filter(Boolean)
            .forEach((segment) => {
                running = `${running}${segment}/`;
                crumbs.push({ label: segment, path: running });
            });
        return crumbs;
    }, [currentFolder, findActiveRoot, rootEntries]);

    if (rootEntries.length === 0) return <Box sx={treeSx.emptyMessage}>{emptyMessage}</Box>;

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

    const copyPath = async (item: DownloadEntry) => {
        try {
            await navigator.clipboard.writeText(downloadPath(item.key, bucketName, rootPrefix));
            enqueueSnackbar('Path copied to clipboard', { variant: 'success' });
        } catch {
            enqueueSnackbar('Unable to copy path to clipboard', { variant: 'error' });
        }
    };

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

    const pathActions = (item: BrowserItem) => (
        <Box component="span" sx={treeSx.actions}>
            <Box
                component="button"
                type="button"
                sx={treeSx.download}
                onClick={() => void copyPath(item)}
                title={`Copy ${item.isFolder ? 'folder' : 'file'} path: ${item.name}`}
                aria-label={`Copy ${item.isFolder ? 'folder' : 'file'} path: ${item.name}`}
            >
                <Copy size={14} />
            </Box>
            {(publicationId || bucketName || (!item.isFolder && item.url)) && (
                <Box
                    component="button"
                    type="button"
                    sx={treeSx.download}
                    onClick={() =>
                        void (item.isFolder ? downloadEntries([item], item.name, item.key) : downloadItem(item))
                    }
                    disabled={item.isFolder ? collectionKey !== null : downloadingKeys.has(item.key)}
                    title={`Download ${item.name}`}
                    aria-label={`Download ${item.isFolder ? 'folder: ' : ''}${item.name}`}
                >
                    {collectionKey === item.key || downloadingKeys.has(item.key) ? (
                        <CircularProgress size={12} color="inherit" />
                    ) : (
                        <Download size={14} />
                    )}
                </Box>
            )}
        </Box>
    );

    const downloadFeedback = (
        <>
            <Dialog
                open={pendingDownload !== null}
                onClose={() => {
                    if (!collectionKey) setPendingDownload(null);
                }}
                aria-labelledby="publication-download-title"
                maxWidth="sm"
                fullWidth
            >
                <DialogTitle id="publication-download-title">Download {pendingDownload?.name}</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        For large downloads, create or select a subfolder such as Downloads/Brainlife. Your browser
                        blocks selecting the entire Downloads or Desktop folder. In the folder picker, use New Folder to
                        create one, then select it.
                    </DialogContentText>
                    <DialogContentText sx={{ mt: 2 }}>
                        Files keep their folder structure. Keep this page open until the download finishes. For
                        downloads up to 256 MB, you can download a ZIP without granting folder access.
                    </DialogContentText>
                    {pickerError && (
                        <DialogContentText role="alert" color="error" sx={{ mt: 2 }}>
                            {pickerError}
                        </DialogContentText>
                    )}
                </DialogContent>
                <DialogActions sx={{ flexWrap: 'wrap', gap: 1 }}>
                    <Button disabled={collectionKey !== null} onClick={() => setPendingDownload(null)}>
                        Cancel
                    </Button>
                    <Button
                        disabled={collectionKey !== null}
                        onClick={() => {
                            if (pendingDownload)
                                void startDownload(
                                    pendingDownload.entries,
                                    pendingDownload.name,
                                    pendingDownload.key,
                                    'zip'
                                );
                        }}
                    >
                        Download ZIP
                    </Button>
                    <Button
                        variant="contained"
                        disabled={collectionKey !== null}
                        onClick={() => {
                            if (pendingDownload)
                                void startDownload(
                                    pendingDownload.entries,
                                    pendingDownload.name,
                                    pendingDownload.key,
                                    'folder'
                                );
                        }}
                    >
                        Choose subfolder
                    </Button>
                </DialogActions>
            </Dialog>
            {collectionStatus && (
                <Box sx={treeSx.status} role="status">
                    <span>{collectionStatus}</span>
                    {collectionKey !== null && (
                        <Box
                            component="button"
                            type="button"
                            sx={treeSx.statusNav}
                            onClick={() => collectionController.current?.abort()}
                        >
                            Cancel
                        </Box>
                    )}
                </Box>
            )}
            {downloadError && (
                <Box sx={treeSx.warning} role="alert">
                    {downloadError}
                </Box>
            )}
        </>
    );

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
            const message =
                typeof caught === 'object' &&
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
            setDownloadError(message);
        } finally {
            setDownloadingKeys((current) => {
                const next = new Set(current);
                next.delete(item.key);
                return next;
            });
        }
    };

    if (groupBySubject) {
        const normalizedSearch = search.trim().toLowerCase();
        const visibleSubjects = datasetsBySubject.filter(([subject, datasets]) => {
            if (!normalizedSearch) return true;
            return (
                subject.toLowerCase().includes(normalizedSearch) ||
                datasets.some((dataset) => {
                    const metadata = datasetMetadata[dataset.datasetId];
                    return (
                        dataset.datasetId.toLowerCase().includes(normalizedSearch) ||
                        metadata?.datatype?.toLowerCase().includes(normalizedSearch) ||
                        metadata?.datatype_tags?.some((tag) => tag.toLowerCase().includes(normalizedSearch))
                    );
                })
            );
        });

        return (
            <Box sx={treeSx.root}>
                {downloadFeedback}
                <Box sx={treeSx.toolbar}>
                    <Box sx={treeSx.subjectHeading}>Datasets grouped by subject</Box>
                </Box>
                <Box component="label" sx={treeSx.search}>
                    <Search size={14} />
                    <Box
                        component="input"
                        sx={pb.pathBrowserSearchInputSx}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search subjects and datatypes"
                    />
                </Box>
                {availableCohorts.length > 1 && (
                    <Box sx={treeSx.cohortSelector} aria-label="Filter datasets by cohort">
                        <Box component="span" sx={treeSx.cohortSelectorLabel}>
                            Cohorts
                        </Box>
                        {availableCohorts.map((cohort) => {
                            const isActive = activeCohorts.has(cohort);
                            return (
                                <Box
                                    component="button"
                                    key={cohort}
                                    type="button"
                                    sx={cohortChipSx(cohort, isActive)}
                                    onClick={() => toggleCohort(cohort)}
                                    aria-pressed={isActive}
                                    title={`${isActive ? 'Hide' : 'Show'} ${cohort} files`}
                                >
                                    {cohort}
                                </Box>
                            );
                        })}
                    </Box>
                )}
                <Box sx={treeSx.table}>
                    <Box sx={treeSx.subjectHeader}>
                        <span>Subject / file</span>
                        <span>Dataset type</span>
                        <span>Size</span>
                    </Box>
                    {loadingSubjects ? (
                        <Box sx={pb.pathBrowserNoticeSx}>
                            <CircularProgress size={16} color="inherit" />
                            <span>Discovering subjects...</span>
                        </Box>
                    ) : visibleSubjects.length === 0 ? (
                        <Box sx={pb.pathBrowserNoticeSx}>
                            {subjectError || 'No dataset folders with subject metadata were found.'}
                        </Box>
                    ) : (
                        visibleSubjects.map(([subject, datasets], subjectIndex) => {
                            const expanded = !!expandedSubjects[subject];
                            const files = subjectFiles[subject] || [];
                            const datatypes = Array.from(
                                new Set(
                                    datasets
                                        .map((dataset) => datasetMetadata[dataset.datasetId]?.datatype)
                                        .filter(Boolean)
                                )
                            ) as string[];
                            const cohorts = sortCohorts(
                                Array.from(
                                    new Set(
                                        datasets
                                            .map((dataset) => cohortMap[dataset.datasetId])
                                            .filter((cohort): cohort is string => !!cohort)
                                    )
                                )
                            );
                            return (
                                <Box sx={subjectIndex > 0 ? treeSx.followingSubjectGroup : undefined} key={subject}>
                                    <Box sx={treeSx.subjectRow}>
                                        <Box sx={treeSx.subjectName}>
                                            <Box
                                                component="button"
                                                type="button"
                                                sx={treeSx.subjectFolderItem}
                                                onClick={() => toggleSubject(subject, datasets)}
                                                aria-expanded={expanded}
                                            >
                                                {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                                                <Folder size={14} />
                                                <Box component="span" sx={pb.pathBrowserItemLabelSx}>
                                                    Subject: {subject}
                                                </Box>
                                                {cohorts.map((cohort) => (
                                                    <Box
                                                        component="span"
                                                        sx={cohortBadgeSx(cohort)}
                                                        key={cohort}
                                                        title={`Cohort: ${cohort}`}
                                                    >
                                                        {cohort}
                                                    </Box>
                                                ))}
                                            </Box>
                                            <Box
                                                component="button"
                                                type="button"
                                                sx={treeSx.download}
                                                title={`Download subject ${subject}`}
                                                aria-label={`Download subject ${subject}`}
                                                disabled={collectionKey !== null}
                                                onClick={() =>
                                                    void downloadEntries(
                                                        datasets,
                                                        `subject-${subject}`,
                                                        `subject:${subject}`
                                                    )
                                                }
                                            >
                                                {collectionKey === `subject:${subject}` ? (
                                                    <CircularProgress size={12} color="inherit" />
                                                ) : (
                                                    <Download size={14} />
                                                )}
                                            </Box>
                                        </Box>
                                        <Box component="span" sx={treeSx.datatypeList}>
                                            {datatypes.map((datatype) => (
                                                <Box
                                                    component="span"
                                                    sx={datatypePillSx(datatype)}
                                                    key={datatype}
                                                    title={datatypeTitle(datatype)}
                                                >
                                                    {datatypeLabel(datatype)}
                                                </Box>
                                            ))}
                                        </Box>
                                        <Box component="span" sx={treeSx.subjectCount}>
                                            {files.length > 0
                                                ? formatCount(files.length, 'file')
                                                : formatCount(datasets.length, 'dataset')}
                                        </Box>
                                    </Box>
                                    {expanded &&
                                        (loadingSubjectFiles[subject] ? (
                                            <Box sx={treeSx.subjectChildNotice}>
                                                <CircularProgress size={16} color="inherit" />
                                                <span>Loading files...</span>
                                            </Box>
                                        ) : files.length === 0 ? (
                                            <Box sx={treeSx.subjectChildNotice}>No files found.</Box>
                                        ) : (
                                            files.map((file) => {
                                                return (
                                                    <Box sx={treeSx.subjectChildRow} key={file.key}>
                                                        <Box sx={treeSx.subjectName}>
                                                            <Box component="span" sx={pb.pathBrowserItemSx}>
                                                                <File size={14} />
                                                                <Box
                                                                    component="span"
                                                                    title={file.key}
                                                                    sx={pb.pathBrowserItemLabelSx}
                                                                >
                                                                    {file.name}
                                                                </Box>
                                                            </Box>
                                                            {pathActions(file)}
                                                        </Box>
                                                        <Box component="span" sx={treeSx.datatypeCell}>
                                                            {file.datatype ? (
                                                                <Box
                                                                    component="span"
                                                                    sx={datatypePillSx(file.datatype)}
                                                                    title={datatypeTitle(
                                                                        file.datatype,
                                                                        file.datatypeTags
                                                                    )}
                                                                >
                                                                    {datatypeLabel(file.datatype)}
                                                                </Box>
                                                            ) : (
                                                                <Box component="span" sx={treeSx.datatypeEmpty}>
                                                                    Unknown
                                                                </Box>
                                                            )}
                                                        </Box>
                                                        <Box component="span" sx={treeSx.subjectCount}>
                                                            {formatSize(file.size)}
                                                        </Box>
                                                    </Box>
                                                );
                                            })
                                        ))}
                                </Box>
                            );
                        })
                    )}
                </Box>
                {subjectError && visibleSubjects.length > 0 && <Box sx={treeSx.warning}>{subjectError}</Box>}
            </Box>
        );
    }

    const canGoUp = !!currentFolder;
    const handleGoUp = () => {
        if (!currentFolder) return;
        const activeRoot = findActiveRoot(currentFolder);
        if (!activeRoot || currentFolder === activeRoot) {
            setCurrentFolder('');
            return;
        }

        const segments = currentFolder.replace(/\/$/, '').split('/').filter(Boolean);
        segments.pop();
        const parent = segments.length ? `${segments.join('/')}/` : '';
        setCurrentFolder(parent.startsWith(activeRoot) ? parent : activeRoot);
    };

    return (
        <Box sx={treeSx.root}>
            {downloadFeedback}
            <Box sx={treeSx.toolbar}>
                <Box component="button" type="button" sx={pb.pathBrowserNavSx} onClick={handleGoUp} disabled={!canGoUp}>
                    Up
                </Box>
                <Box sx={pb.pathBrowserCrumbsSx}>
                    <Box
                        component="button"
                        type="button"
                        sx={pb.pathBrowserCrumbSx}
                        onClick={() => setCurrentFolder('')}
                    >
                        Shared
                    </Box>
                    {breadcrumbs.map((crumb) => (
                        <Box
                            component="button"
                            key={`${crumb.path}-${crumb.label}`}
                            type="button"
                            sx={pb.pathBrowserCrumbSx}
                            onClick={() => setCurrentFolder(crumb.path)}
                        >
                            {crumb.label}
                        </Box>
                    ))}
                </Box>
            </Box>
            {(subjectLabel || currentFolder) && (
                <Box sx={treeSx.bulkActions}>
                    {subjectLabel && (publicationId || bucketName) && (
                        <Box
                            component="button"
                            type="button"
                            sx={treeSx.bulkNav}
                            disabled={collectionKey !== null}
                            onClick={() =>
                                void downloadEntries(rootEntries, `subject-${subjectLabel}`, 'selected-subject')
                            }
                        >
                            {collectionKey === 'selected-subject' ? (
                                <CircularProgress size={12} color="inherit" />
                            ) : (
                                <Download size={14} />
                            )}
                            Download subject {subjectLabel}
                        </Box>
                    )}
                    {currentFolder &&
                        pathActions({
                            name: currentFolder.replace(/\/$/, '').split('/').pop() || currentFolder,
                            key: currentFolder,
                            isFolder: true,
                            isFile: false,
                        })}
                </Box>
            )}
            <Box component="label" sx={treeSx.search}>
                <Search size={14} />
                <Box
                    component="input"
                    sx={pb.pathBrowserSearchInputSx}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search files and folders"
                />
            </Box>
            <Box sx={treeSx.table}>
                <Box sx={treeSx.header}>
                    <span>Name</span>
                    <span>Size</span>
                </Box>
                {isLoading ? (
                    <Box sx={pb.pathBrowserNoticeSx}>
                        <CircularProgress size={16} color="inherit" />
                        <span>Loading objects...</span>
                    </Box>
                ) : error ? (
                    <Box sx={pb.pathBrowserNoticeSx}>{error}</Box>
                ) : visibleItems.length === 0 ? (
                    <Box sx={pb.pathBrowserNoticeSx}>No files found in this location.</Box>
                ) : (
                    visibleItems.map((item, itemIndex) => {
                        return (
                            <Box key={item.key} sx={itemIndex > 0 ? treeSx.followingRow : treeSx.row}>
                                <Box sx={pb.pathBrowserNameSx}>
                                    <Box
                                        component="button"
                                        type="button"
                                        sx={item.isFolder ? pb.pathBrowserFolderItemSx : pb.pathBrowserItemSx}
                                        onClick={() => {
                                            if (item.isFolder) setCurrentFolder(item.key);
                                        }}
                                    >
                                        {item.isFolder ? <Folder size={14} /> : <File size={14} />}
                                        <Box component="span" sx={pb.pathBrowserItemLabelSx}>
                                            {item.name}
                                        </Box>
                                    </Box>
                                    {pathActions(item)}
                                </Box>
                                <Box component="span" sx={pb.pathBrowserMetaSx}>
                                    {item.isFile ? formatSize(item.size) : ''}
                                </Box>
                            </Box>
                        );
                    })
                )}
            </Box>
        </Box>
    );
}

export default PublicationPathTree;
