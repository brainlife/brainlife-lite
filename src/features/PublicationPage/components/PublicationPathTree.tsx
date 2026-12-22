import type { BrowserItem, SubjectDataset } from '@/domains/publication/publicationStorage.helpers';
import { usePublicationDownloads } from '@/features/PublicationPage/hooks/usePublicationDownloads';
import { usePublicationS3Browser } from '@/features/PublicationPage/hooks/usePublicationS3Browser';
import { usePublicationSubjects } from '@/features/PublicationPage/hooks/usePublicationSubjects';
import { Box, CircularProgress } from '@mui/material';
import { Copy, Download, File, Folder, Search } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useMemo, useState } from 'react';
import * as pb from '@/ui/pathBrowser.consts';
import { pathBrowserCrumbSx as crumbSx } from '@/ui/pathBrowser.consts';
import PublicationDownloadDialog from './PublicationDownloadDialog';
import * as treeSx from './PublicationPathTree.consts';
import { formatSize } from './PublicationPathTree.helpers';
import PublicationSubjectList from './PublicationSubjectList';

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

interface PathActionsProps {
    item: BrowserItem;
    canDownload: boolean;
    collectionKey: string | null;
    downloadingKeys: Set<string>;
    onCopy: (item: BrowserItem) => void;
    onFolderDownload: (item: BrowserItem) => void;
    onFileDownload: (item: BrowserItem) => void;
}

const EMPTY_COHORTS: string[] = [];

function PathActions({
    item,
    canDownload,
    collectionKey,
    downloadingKeys,
    onCopy,
    onFolderDownload,
    onFileDownload,
}: PathActionsProps) {
    return (
        <Box component="span" sx={treeSx.actions}>
            <Box
                component="button"
                type="button"
                sx={treeSx.download}
                onClick={() => onCopy(item)}
                title={`Copy ${item.isFolder ? 'folder' : 'file'} path: ${item.name}`}
                aria-label={`Copy ${item.isFolder ? 'folder' : 'file'} path: ${item.name}`}
            >
                <Copy size={14} />
            </Box>
            {canDownload && (
                <Box
                    component="button"
                    type="button"
                    sx={treeSx.download}
                    onClick={() => (item.isFolder ? onFolderDownload(item) : onFileDownload(item))}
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
}

function PathTreeNotice({ isLoading, error }: { isLoading: boolean; error: string | null }) {
    if (isLoading) {
        return (
            <Box sx={pb.pathBrowserNoticeSx}>
                <CircularProgress size={16} color="inherit" />
                <span>Loading objects...</span>
            </Box>
        );
    }
    return <Box sx={pb.pathBrowserNoticeSx}>{error || 'No files found in this location.'}</Box>;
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
    const [search, setSearch] = useState('');
    const browser = usePublicationS3Browser({
        paths,
        bucketName,
        publicationId,
        groupId,
        groupIndex,
        isBrowsingDisabled: groupBySubject,
    });
    const { rootEntries, currentFolder, setCurrentFolder } = browser;
    const subjects = usePublicationSubjects({
        paths,
        rootEntries,
        loadLevel: browser.loadLevel,
        isEnabled: groupBySubject,
        cohortRestrict,
        allowedCohorts,
    });
    const downloads = usePublicationDownloads({
        publicationId,
        bucketName,
        rootPrefix,
        groupId,
        groupIndex,
        loadLevel: browser.loadLevel,
    });
    const { collectionKey, downloadingKeys } = downloads;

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
        const sourceItems = currentFolder ? browser.items : rootItems;
        return sourceItems.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
    }, [currentFolder, browser.items, rootItems, search]);

    if (rootEntries.length === 0) return <Box sx={treeSx.emptyMessage}>{emptyMessage}</Box>;

    const handleCopyPath = async (item: BrowserItem) => {
        if (await downloads.copyPath(item)) enqueueSnackbar('Path copied to clipboard', { variant: 'success' });
        else enqueueSnackbar('Unable to copy path to clipboard', { variant: 'error' });
    };
    const renderPathActions = (item: BrowserItem) => (
        <PathActions
            item={item}
            canDownload={!!(publicationId || bucketName || (!item.isFolder && item.url))}
            collectionKey={collectionKey}
            downloadingKeys={downloadingKeys}
            onCopy={(target) => void handleCopyPath(target)}
            onFolderDownload={(target) => downloads.downloadEntries([target], target.name, target.key)}
            onFileDownload={(target) => void downloads.downloadItem(target)}
        />
    );
    const downloadDialog = <PublicationDownloadDialog downloads={downloads} />;

    if (groupBySubject) {
        return (
            <Box sx={treeSx.root}>
                {downloadDialog}
                <PublicationSubjectList
                    search={search}
                    onSearchChange={setSearch}
                    subjects={subjects}
                    collectionKey={collectionKey}
                    onSubjectDownload={(subject: string, datasets: SubjectDataset[]) =>
                        downloads.downloadEntries(datasets, `subject-${subject}`, `subject:${subject}`)
                    }
                    renderFileActions={renderPathActions}
                />
            </Box>
        );
    }

    return (
        <Box sx={treeSx.root}>
            {downloadDialog}
            <Box sx={treeSx.toolbar}>
                <Box
                    component="button"
                    type="button"
                    sx={pb.pathBrowserNavSx}
                    onClick={browser.handleGoUp}
                    disabled={!currentFolder}
                >
                    Up
                </Box>
                <Box sx={pb.pathBrowserCrumbsSx}>
                    <Box component="button" type="button" sx={crumbSx} onClick={() => setCurrentFolder('')}>
                        Shared
                    </Box>
                    {browser.breadcrumbs.map((crumb) => (
                        <Box
                            component="button"
                            key={`${crumb.path}-${crumb.label}`}
                            type="button"
                            sx={crumbSx}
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
                                downloads.downloadEntries(rootEntries, `subject-${subjectLabel}`, 'selected-subject')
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
                        renderPathActions({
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
                {browser.isLoading || browser.error || visibleItems.length === 0 ? (
                    <PathTreeNotice isLoading={browser.isLoading} error={browser.error} />
                ) : (
                    visibleItems.map((item, itemIndex) => (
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
                                {renderPathActions(item)}
                            </Box>
                            <Box component="span" sx={pb.pathBrowserMetaSx}>
                                {item.isFile ? formatSize(item.size) : ''}
                            </Box>
                        </Box>
                    ))
                )}
            </Box>
        </Box>
    );
}

export default PublicationPathTree;
