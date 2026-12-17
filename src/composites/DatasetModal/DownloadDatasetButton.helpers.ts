import { IDataset } from '@/domains/dataset/Dataset.model';

export interface IDatasetDownloadLinks {
    /** The dataset's files as a .tar.gz. Needs the user's JWT because the browser can't send a header. */
    dataset?: string;
    provenance?: string;
    reproduceScript?: string;
    /** The App's source at the commit that produced the dataset. */
    appCode?: string;
}

/**
 * Links behind the dataset window's Download menu (the same endpoints the old warehouse UI used).
 * A link is left out when its item can't work: signed out or no storage for the dataset itself,
 * no provenance for provenance.json and reproduce.sh, no commit id for the App code.
 */
export function getDatasetDownloadLinks(
    dataset: Pick<IDataset, '_id' | 'storage' | 'prov'> | undefined,
    jwt: string | undefined,
    warehouseApiUrl: string
): IDatasetDownloadLinks {
    if (!dataset?._id) return {};
    const id = encodeURIComponent(dataset._id);
    const links: IDatasetDownloadLinks = {};

    if (dataset.storage && jwt)
        links.dataset = `${warehouseApiUrl}dataset/download/${id}?at=${encodeURIComponent(jwt)}`;

    if (dataset.prov) {
        links.provenance = `${warehouseApiUrl}dataset/prov/${id}`;
        links.reproduceScript = `${warehouseApiUrl}dataset/provscript/${id}`;
    }

    const task = dataset.prov?.task;
    if (task?.service && task.commit_id)
        links.appCode = `https://github.com/${task.service}/archive/${task.commit_id}.zip`;

    return links;
}
