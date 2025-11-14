import { IGroup, ICreateGroupRequest, IProject, ICreateProjectRequest } from '@/models/Project.model';

// Use environment variable in production, proxy in development
// Remove trailing slash to prevent double slashes in URLs
const API_BASE = (import.meta.env.VITE_WAREHOUSE_API_URL || '/api/warehouse').replace(/\/$/, '');
const AUTH_API_BASE = (import.meta.env.VITE_AUTH_API_URL || '/api/auth').replace(/\/$/, '');

export interface ApiResponse<T> {
    data?: T;
    error?: string;
    message?: string;
}

// Helper function to get JWT token from localStorage
const getAuthHeaders = () => {
    const jwt = localStorage.getItem('jwt');
    return {
        'Content-Type': 'application/json',
        ...(jwt && { Authorization: `Bearer ${jwt}` }),
    };
};

// Group API functions
export const groupApi = {
    // Create a new group via auth API
    async createGroup(groupData: ICreateGroupRequest): Promise<ApiResponse<IGroup>> {
        try {
            const response = await fetch(`${AUTH_API_BASE}/group`, {
                method: 'POST',
                headers: getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(groupData),
            });

            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to create group: ${error}` };
            }

            const group = await response.json();
            return { data: group };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    },

    // Get user's groups
    async getUserGroups(): Promise<ApiResponse<IGroup[]>> {
        try {
            const response = await fetch(`${AUTH_API_BASE}/groups`, {
                method: 'GET',
                headers: getAuthHeaders(),
                credentials: 'include',
            });

            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to fetch groups: ${error}` };
            }

            const groups = await response.json();
            return { data: groups };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    },
};

// Project API functions
export const projectApi = {
    // Create a new project via warehouse API
    async createProject(projectData: ICreateProjectRequest): Promise<ApiResponse<IProject>> {
        try {
            const response = await fetch(`${API_BASE}/project`, {
                method: 'POST',
                headers: getAuthHeaders(),
                credentials: 'include',
                body: JSON.stringify(projectData),
            });

            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to create project: ${error}` };
            }

            const project = await response.json();
            return { data: project };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    },

    // Get user's projects
    async getUserProjects(): Promise<ApiResponse<IProject[]>> {
        try {
            const response = await fetch(`${API_BASE}/projects/mine`, {
                method: 'GET',
                headers: getAuthHeaders(),
                credentials: 'include',
            });

            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to fetch projects: ${error}` };
            }

            const projects = await response.json();
            return { data: projects };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    },

    // Get a specific project by ID
    async getProject(projectId: string): Promise<ApiResponse<IProject>> {
        try {
            const response = await fetch(`${API_BASE}/project/${projectId}`, {
                method: 'GET',
                headers: getAuthHeaders(),
                credentials: 'include',
            });

            if (!response.ok) {
                const error = await response.text();
                return { error: `Failed to fetch project: ${error}` };
            }

            const project = await response.json();
            return { data: project };
        } catch (error) {
            return { error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    },
};
