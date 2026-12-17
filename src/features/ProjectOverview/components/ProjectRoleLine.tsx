import { Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin } from '@/app/AuthContext.helpers';
import { IProject } from '@/domains/project/Project.model';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { organizationRole, projectRoleLabel } from '@/domains/organization/organizationRoles';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';

/** Says where the viewer's rights on this project come from. */
function ProjectRoleLine({ project }: { project: IProject }) {
    const { auth } = useAuth();
    const roles = useProjectPrivileges(project._id, auth.payload.sub?.toString());
    const filedUnder = useQuery(organizationQueries.detail(roles.isAdmin ? project.organization : null));
    const userId = auth.payload.id === undefined ? undefined : String(auth.payload.id);
    // the warehouse adds a lab's administrators to the projects filed under it
    const viaLab =
        filedUnder.data?.kind === 'lab' && organizationRole(filedUnder.data, userId) === 'admin'
            ? filedUnder.data.name
            : null;
    const label = projectRoleLabel({ ...roles, isPlatformAdmin: isPlatformAdmin(auth.payload), viaLab });
    if (!label) return null;
    return (
        <Typography variant="body2" color="text.secondary">
            {label}
        </Typography>
    );
}

export default ProjectRoleLine;
