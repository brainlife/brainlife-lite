import axiosInstance from '@/app/axios.config';

/** Names a publication group by id, or by its index for groups saved before ids existed. */
export type PublicationGroupRef = { groupId?: string; groupIndex?: number };

export interface PublicationS3Entry {
    name: string;
    key: string;
    size?: number;
    lastModified?: string;
    url?: string;
}

export interface PublicationS3Level {
    folders?: PublicationS3Entry[];
    files?: PublicationS3Entry[];
    isTruncated?: boolean;
    nextContinuationToken?: string;
}

const groupParams = ({ groupId, groupIndex }: PublicationGroupRef) =>
    groupId ? { groupId } : { groupIdx: groupIndex };

export async function listPublicationS3Level(
    publicationId: string,
    group: PublicationGroupRef,
    prefix: string,
    continuationToken: string | undefined,
    signal?: AbortSignal
) {
    const response = await axiosInstance.get<PublicationS3Level>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}pub/s3view`,
        {
            signal,
            params: {
                pubId: publicationId,
                ...groupParams(group),
                prefix,
                ...(continuationToken ? { continuationToken } : {}),
            },
        }
    );
    return response.data;
}

export async function signedPublicationDownloadUrl(
    publicationId: string,
    group: PublicationGroupRef,
    key: string,
    signal?: AbortSignal
) {
    const response = await axiosInstance.get<{ url: string }>(
        `${import.meta.env.VITE_WAREHOUSE_API_URL}pub/s3download`,
        {
            signal,
            params: { pubId: publicationId, ...groupParams(group), key },
        }
    );
    if (!response.data.url) throw new Error('No download URL is available.');
    return response.data.url;
}
