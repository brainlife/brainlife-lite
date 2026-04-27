import { IProjectDataset } from '@/models/Project.model';

/**
 * Service for the warehouse-next /projectconfig endpoints.
 *
 * Persists per-project DANDI and BossDB dataset configuration server-side
 * (replacing the previous localStorage-only approach in
 * src/utils/externalDatasets.ts) so configs follow the project, not the
 * browser, and are visible to every authorized project user — including
 * users invited to the project after the config was created.
 *
 * Only DANDI and BossDB project flows use this service; "normal" brainlife
 * projects (regular datasets) are unaffected.
 */

const API_BASE = (import.meta.env.VITE_WAREHOUSE_API_URL || '/api/warehouse').replace(/\/$/, '');

const getAuthHeaders = () => {
    const jwt = localStorage.getItem('jwt');
    return {
        'Content-Type': 'application/json',
        ...(jwt && { Authorization: `Bearer ${jwt}` }),
    };
};

export type ProjectConfigSource = 'dandi' | 'bossdb';

export interface IProjectConfig {
    _id: string;
    project: string;
    source: ProjectConfigSource;
    source_dataset_id: string;
    config: {
        s3bucket?: string;
        s3prefix?: string;
        name?: string;
        description?: string;
        dandiVersion?: string;
        [key: string]: unknown;
    };
    user_id?: string;
    updated_by?: string;
    create_date?: string;
    update_date?: string;
    removed?: boolean;
}

export interface ProjectConfigUpsertRequest {
    project: string;
    source: ProjectConfigSource;
    source_dataset_id: string;
    config: IProjectConfig['config'];
}

export interface ApiResponse<T> {
    data?: T;
    error?: string;
}

const DANDI_BUCKET = 'dandiarchive';
const BOSSDB_BUCKET = 'bossdb-open-data';

/**
 * Convert an `IProjectDataset` (frontend shape used by CreateProjectModal,
 * DandiDatasetBrowser, ExternalDatasetS3Browser, etc.) into the backend
 * upsert payload. Only DANDI and BossDB sources are supported.
 */
export function datasetToConfigPayload(projectId: string, dataset: IProjectDataset): ProjectConfigUpsertRequest {
    if (dataset.type === 'dandi') {
        // DANDI's canonical dataset identifier is the Dandiset ID (e.g. "000003").
        // The frontend `id` is the S3 prefix (e.g. "dandisets/000003/"), kept in
        // config.s3prefix so the S3 browser can use it directly.
        const dandisetId =
            (dataset.metadata?.originalId as string | undefined) ||
            dataset.id.replace(/^dandisets\//, '').replace(/\/$/, '');
        return {
            project: projectId,
            source: 'dandi',
            source_dataset_id: dandisetId,
            config: {
                s3bucket: DANDI_BUCKET,
                s3prefix: dataset.id,
                ...dataset.metadata,
            },
        };
    }

    // bossdb
    return {
        project: projectId,
        source: 'bossdb',
        source_dataset_id: dataset.id,
        config: {
            s3bucket: BOSSDB_BUCKET,
            s3prefix: dataset.id,
            ...dataset.metadata,
        },
    };
}

/**
 * Convert a stored `IProjectConfig` back into the `IProjectDataset` shape
 * the existing UI components already understand (so we can swap the data
 * source without touching DandiDatasetBrowser / ExternalDatasetS3Browser).
 */
export function configToDataset(config: IProjectConfig): IProjectDataset {
    const { source, source_dataset_id, config: cfg } = config;
    if (source === 'dandi') {
        const id = (cfg?.s3prefix as string | undefined) || `dandisets/${source_dataset_id}/`;
        return {
            type: 'dandi',
            id,
            metadata: {
                ...(cfg || {}),
                originalId: source_dataset_id,
            },
        };
    }
    return {
        type: 'bossdb',
        id: (cfg?.s3prefix as string | undefined) || source_dataset_id,
        metadata: { ...(cfg || {}) },
    };
}

export const projectConfigApi = {
    async list(projectId: string, source?: ProjectConfigSource): Promise<ApiResponse<IProjectConfig[]>> {
        try {
            const params = new URLSearchParams({ project: projectId });
            if (source) params.append('source', source);
            const response = await fetch(`${API_BASE}/projectconfig?${params.toString()}`, {
                method: 'GET',
                headers: getAuthHeaders(),
                credentials: 'include',
            });
            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to fetch project configs: ${error}` };
            }
            const json = (await response.json()) as { configs: IProjectConfig[] };
            return { data: json.configs || [] };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error' };
        }
    },

    async upsert(payload: ProjectConfigUpsertRequest): Promise<ApiResponse<IProjectConfig>> {
        try {
            const response = await fetch(`${API_BASE}/projectconfig`, {
                method: 'POST',
                headers: getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(payload),
            });
            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to save project config: ${error}` };
            }
            return { data: (await response.json()) as IProjectConfig };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error' };
        }
    },

    async remove(configId: string): Promise<ApiResponse<{ status: string }>> {
        try {
            const response = await fetch(`${API_BASE}/projectconfig/${configId}`, {
                method: 'DELETE',
                headers: getAuthHeaders(),
                credentials: 'include',
            });
            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to delete project config: ${error}` };
            }
            return { data: (await response.json()) as { status: string } };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error' };
        }
    },
};
