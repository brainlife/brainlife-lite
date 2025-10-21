import { IProject } from '@/models/Project.model';

export const usesS3Storage = (project: IProject | undefined | null) => {
    if (!project) return false;
    return (project.type === 'raw' && project.storage === 's3') || project.storage === 's3fs';
};
