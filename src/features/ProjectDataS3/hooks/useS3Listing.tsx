import type { IBreadcrumbItem } from '@/ui/Breadcrumbs';
import useGetS3Files from '@/domains/taskFile/useGetS3Files';
import type { IProject } from '@/domains/project/Project.model';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { buildBreadcrumbTrail, mapS3ListingToItems } from '../ProjectDataS3.helpers';
import type { S3Item } from '../s3.helpers';

function useS3Listing(projectId: string | undefined, project: IProject | null | undefined) {
    const { enqueueSnackbar } = useSnackbar();
    const [continuationToken, setContinuationToken] = useState<string | null>(null);
    const { mutateAsync: getS3Files, isPending: isLoading } = useGetS3Files();
    const [s3Items, setS3Items] = useState<S3Item[]>([]);
    const [searchParams, setSearchParams] = useSearchParams();
    const [breadcrumbItems, setBreadcrumbItems] = useState<IBreadcrumbItem[]>([]);

    const currentPath = searchParams.get('path') ?? '';

    const updateBreadcrumbs = useCallback(
        (prefix: string) => {
            if (!projectId) return;
            setBreadcrumbItems(
                buildBreadcrumbTrail(prefix, project?.name).map(({ name, path }) => ({
                    name,
                    path,
                    onClick: () => {
                        setS3Items([]);
                        searchParams.set('path', path);
                        setSearchParams(searchParams);
                    },
                }))
            );
        },
        [project?.name, projectId, searchParams, setSearchParams]
    );

    const fetchFiles = useCallback(
        async (projectId: string, prefix: string, continuationToken: string | null) => {
            try {
                const res = await getS3Files({
                    projectId: projectId,
                    prefix: prefix,
                    continuationToken: continuationToken,
                });
                const newItems = mapS3ListingToItems(res);
                setS3Items((prev) => {
                    if (continuationToken) {
                        return [...prev, ...newItems];
                    } else {
                        return newItems;
                    }
                });
                setContinuationToken(res.nextContinuationToken || null);
                updateBreadcrumbs(prefix);
            } catch (error) {
                enqueueSnackbar({
                    message: 'There was an error fetching the requested files',
                    variant: 'error',
                });
                console.error(error);
                console.error('Error loading files:', error);
                enqueueSnackbar('Error loading files', {
                    variant: 'error',
                    key: 'load-files-error',
                    preventDuplicate: true,
                });
            }
        },
        [enqueueSnackbar, getS3Files, updateBreadcrumbs]
    );

    // initial fetch
    useEffect(() => {
        if (!projectId) return;
        const path = searchParams.get('path');
        void fetchFiles(projectId, path ?? '', null);
    }, [fetchFiles, projectId, searchParams, updateBreadcrumbs]);

    const handleFolderOpen = (folderPath: string) => {
        setContinuationToken(null);
        setS3Items([]);

        searchParams.set('path', folderPath);
        setSearchParams(searchParams);
    };

    const handleScrollToEnd = () => {
        if (!projectId || !continuationToken) return;
        void fetchFiles(projectId, currentPath, continuationToken);
    };

    const handleItemSelectionToggle = (selectedItem: S3Item) => {
        setS3Items((prev) =>
            prev.map((item) => (selectedItem.path === item.path ? { ...item, selected: !item.selected } : item))
        );
    };

    const handleSelectionClear = () => {
        setS3Items((prev) => prev.map((item) => ({ ...item, selected: false })));
    };

    const selectedItems = s3Items.filter((item) => item.selected);

    return {
        s3Items,
        selectedItems,
        breadcrumbItems,
        currentPath,
        isLoading,
        handleFolderOpen,
        handleScrollToEnd,
        handleItemSelectionToggle,
        handleSelectionClear,
    };
}

export default useS3Listing;
