import Breadcrumbs from '@/ui/Breadcrumbs';
import { projectQueries } from '@/domains/project/projectQueries';
import { Box } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import FilesTableS3 from './components/FilesTableS3';
import MapS3DataToDatatypeDialog from './components/MapS3DataToDatatypeDialog';
import S3DownloadProgressSnackbar from './components/S3DownloadProgressSnackbar';
import S3FilterBar from './components/S3FilterBar';
import S3SelectionActions from './components/S3SelectionActions';
import S3ProjectDataViewSwitch from '@/domains/project/S3ProjectDataViewSwitch';
import useCopySelectedS3Urls from './hooks/useCopySelectedS3Urls';
import useS3Downloads from './hooks/useS3Downloads';
import useS3ItemFilters from './hooks/useS3ItemFilters';
import useS3Listing from './hooks/useS3Listing';
import type { S3Item } from './s3.helpers';

function ProjectDataS3() {
    const { projectId } = useParams<{ projectId: string }>();
    const { data: project } = useQuery(projectQueries.detail(projectId));
    const listing = useS3Listing(projectId, project);
    const filters = useS3ItemFilters(listing.s3Items);
    const downloads = useS3Downloads(projectId, listing.currentPath, listing.selectedItems);
    const handleSelectedPathsCopy = useCopySelectedS3Urls(project, listing.selectedItems);

    const [mapDialogOpen, setMapDialogOpen] = useState(false);
    const [mapDialogItems, setMapDialogItems] = useState<S3Item[]>([]);

    const handleItemClick = (item: S3Item) => {
        if (item.type === 'folder') {
            listing.handleFolderOpen(item.path);
        } else {
            void downloads.handleDownloadSingleFile(item);
        }
    };

    const handleMapDialogOpen = (items: S3Item[]) => {
        setMapDialogItems(items);
        setMapDialogOpen(true);
    };

    const handleMapDialogClose = () => {
        setMapDialogOpen(false);
        setMapDialogItems([]);
    };

    const refScrollContainer = useRef<HTMLDivElement>(null);
    const [offsetTopPage, setOffsetTopPage] = useState(0);
    useEffect(() => {
        if (refScrollContainer.current) {
            const top = refScrollContainer.current.getBoundingClientRect().top;
            setOffsetTopPage(top);
        }
    }, [listing.selectedItems.length]);

    return (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
                bgcolor: 'background.paper',
                mt: 2,
            }}
        >
            <S3ProjectDataViewSwitch project={project} />
            <S3DownloadProgressSnackbar
                open={downloads.openSnackbar}
                downloadProgress={downloads.downloadProgress}
                onClose={downloads.handleProgressClose}
            />
            <S3FilterBar
                nameFilter={filters.nameFilter}
                typeFilter={filters.typeFilter}
                isDownloadPending={downloads.downloadSingleFileIsPending}
                onNameFilterChange={filters.setNameFilter}
                onTypeFilterChange={filters.setTypeFilter}
            />

            {listing.selectedItems.length > 0 && (
                <S3SelectionActions
                    projectId={projectId}
                    selectedItems={listing.selectedItems}
                    onSelectionClear={listing.handleSelectionClear}
                    onDownload={() => void downloads.handleSelectedDownload()}
                    onPathsCopy={() => void handleSelectedPathsCopy()}
                    onUseWithApps={() => handleMapDialogOpen(listing.selectedItems)}
                />
            )}

            {projectId && (
                <MapS3DataToDatatypeDialog
                    open={mapDialogOpen}
                    projectId={projectId}
                    items={mapDialogItems}
                    onClose={handleMapDialogClose}
                    onRegistered={listing.handleSelectionClear}
                />
            )}

            <Box sx={{ mb: 1 }}>
                <Breadcrumbs breadcrumbs={listing.breadcrumbItems} />
            </Box>

            {/* File table */}
            <Box sx={{ overflow: 'auto' }}>
                <FilesTableS3
                    toggleSizeSort={filters.handleSizeSortToggle}
                    toggleModifiedSort={filters.handleModifiedSortToggle}
                    toggleNameSort={filters.handleNameSortToggle}
                    sortBySize={filters.sortBySize}
                    sortByModified={filters.sortByModified}
                    sortByName={filters.sortByName}
                    ref={refScrollContainer}
                    s3Items={filters.filteredS3Items}
                    onClickDownload={downloads.handleItemDownload}
                    onUseWithApps={(item) => handleMapDialogOpen([item])}
                    isLoading={listing.isLoading}
                    handleUpdateSelection={listing.handleItemSelectionToggle}
                    handleClick={handleItemClick}
                    onScrollToEnd={listing.handleScrollToEnd}
                    tableContainerProps={{
                        sx: { maxHeight: `calc(100vh - ${offsetTopPage}px)`, overflow: 'auto' },
                    }}
                    bucketName={project?.storage_config?.bucket || 'apex-connects'}
                    currentPath={listing.currentPath}
                    project={project}
                />
            </Box>
        </Box>
    );
}

export default ProjectDataS3;
