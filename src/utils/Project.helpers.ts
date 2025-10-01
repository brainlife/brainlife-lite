import { IProject } from '@/models/Project.model';

export const isLeanProject = (project: IProject | undefined | null) => {
    if (!project) return false;
    return project.type === 'raw' && project.storage === 's3';
};
