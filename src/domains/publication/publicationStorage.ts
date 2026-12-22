import axiosInstance from '@/app/axios.config';
import { readRemoteText } from '@/lib/remoteFile';
import { parseS3Level, type S3Level } from './publicationStorage.helpers';

/** Names a publication group by id, or by its index for groups saved before ids existed. */
export type PublicationGroupRef = { groupId?: string; groupIndex?: number };

interface PublicationS3Entry {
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

export interface LoadPublicationS3LevelOptions {
    publicationId?: string;
    bucketName?: string;
    group: PublicationGroupRef;
    prefix: string;
    signal?: AbortSignal;
}

/** Lists every page of one S3 level, from the publication API or, without a publication id, the public bucket. */
export async function loadPublicationS3Level({
    publicationId,
    bucketName,
    group,
    prefix,
    signal,
}: LoadPublicationS3LevelOptions): Promise<S3Level> {
    const result: S3Level = { folders: [], files: [] };
    let continuationToken: string | undefined;
    const seenTokens = new Set<string>();
    do {
        let level: S3Level;
        if (publicationId) {
            const listing = await listPublicationS3Level(publicationId, group, prefix, continuationToken, signal);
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
            const { ok, status, text } = await readRemoteText(url, { signal });
            if (!ok) throw new Error(`Failed to load S3 objects (${status})`);
            level = parseS3Level(text, prefix);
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
}
