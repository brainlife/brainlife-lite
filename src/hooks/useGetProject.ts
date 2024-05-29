import { useEffect, useState } from 'react';
import { IProject, mockMyProjects, mockPublicProjects } from './useGetUserProjects';

function useGetProject(projectId: string | undefined) {
    const [project, setProject] = useState<IProject>();

    useEffect(() => {
        if (!projectId) return;
        const allProjects = [...mockMyProjects];
        allProjects.push(...mockPublicProjects);
        const foundProject = allProjects.find((project) => project._id === projectId);
        setProject(foundProject);
    }, [projectId]);

    return {
        data: project,
    };
}

export default useGetProject;
