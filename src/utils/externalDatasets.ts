import { IProjectDataset } from '@/models/Project.model';

const EXTERNAL_DATASETS_KEY = 'brainlife_external_datasets';

interface StoredProjectDataset {
    projectId: string;
    datasets: IProjectDataset[];
    createdAt: number;
}

class ExternalDatasetsManager {
    private getStoredDatasets(): StoredProjectDataset[] {
        try {
            const stored = localStorage.getItem(EXTERNAL_DATASETS_KEY);
            return stored ? JSON.parse(stored) : [];
        } catch {
            return [];
        }
    }

    private saveStoredDatasets(datasets: StoredProjectDataset[]): void {
        try {
            localStorage.setItem(EXTERNAL_DATASETS_KEY, JSON.stringify(datasets));
        } catch {
            // Handle storage errors silently
        }
    }

    /**
     * Store external datasets for a project
     */
    setProjectDatasets(projectId: string, datasets: IProjectDataset[]): void {
        const stored = this.getStoredDatasets();
        const existing = stored.findIndex((item) => item.projectId === projectId);

        const newItem: StoredProjectDataset = {
            projectId,
            datasets,
            createdAt: Date.now(),
        };

        if (existing >= 0) {
            stored[existing] = newItem;
        } else {
            stored.push(newItem);
        }

        // Clean up old entries (older than 30 days)
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        const filtered = stored.filter((item) => item.createdAt > thirtyDaysAgo);

        this.saveStoredDatasets(filtered);
    }

    /**
     * Get external datasets for a project
     */
    getProjectDatasets(projectId: string): IProjectDataset[] | null {
        const stored = this.getStoredDatasets();
        const found = stored.find((item) => item.projectId === projectId);
        return found?.datasets || null;
    }

    /**
     * Remove external datasets for a project
     */
    removeProjectDatasets(projectId: string): void {
        const stored = this.getStoredDatasets();
        const filtered = stored.filter((item) => item.projectId !== projectId);
        this.saveStoredDatasets(filtered);
    }

    /**
     * Clear all stored datasets
     */
    clearAll(): void {
        localStorage.removeItem(EXTERNAL_DATASETS_KEY);
    }
}

export const externalDatasetsManager = new ExternalDatasetsManager();
