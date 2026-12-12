import ProjectSectionDataAgreements from '@/features/ProjectOverview/components/ProjectSectionDataAgreements';
import ProjectSectionPeople from '@/features/ProjectOverview/components/ProjectSectionPeople';
import ProjectSectionResources from '@/features/ProjectOverview/components/ProjectSectionResources';
import ProjectSidebarProcessing from '@/features/ProjectOverview/components/ProjectSidebarProcessing';
import { IProject } from '@/domains/project/Project.model';
import { Stack } from '@mui/material';

function ProjectPageSidebar({ project }: { project: IProject }) {
    return (
        <Stack spacing={1}>
            <ProjectSidebarProcessing project={project} />
            <ProjectSectionPeople project={project} />
            <ProjectSectionResources project={project} />
            <ProjectSectionDataAgreements project={project} />
        </Stack>
    );
}

export default ProjectPageSidebar;
