import type { IProject } from '@/domains/project/Project.model';
import { useSnackbar } from 'notistack';
import { getS3Url, type S3Item } from '../s3.helpers';

function useCopySelectedS3Urls(project: IProject | null | undefined, selectedItems: S3Item[]) {
    const { enqueueSnackbar } = useSnackbar();

    return async () => {
        if (selectedItems.length === 0) return;

        try {
            const urls = selectedItems.map((item) =>
                getS3Url(project, project?.storage_config?.bucket || 'apex-connects', item.path, '')
            );
            await navigator.clipboard.writeText(urls.join('\n'));
            enqueueSnackbar(selectedItems.length === 1 ? 'URL copied to clipboard' : 'URLs copied to clipboard', {
                variant: 'success',
            });
        } catch {
            enqueueSnackbar('Unable to copy URLs to clipboard', { variant: 'error' });
        }
    };
}

export default useCopySelectedS3Urls;
