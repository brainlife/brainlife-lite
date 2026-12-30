import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin } from '@/app/AuthContext.helpers';
import PageSection from '@/ui/Layout/PageSection';
import { projectQueries } from '@/domains/project/projectQueries';
import type { IResource } from '@/domains/resource/Resource.model';
import {
    Link,
    Skeleton,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import { buildProjectUsageRows, MIN_PROJECT_HOURS, type ProjectUsageRow } from './ResourceUsage.helpers';

const numberCellSx = { textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' } as const;

function ProjectName({ row }: { row: ProjectUsageRow }) {
    if (!row.project) {
        return (
            <Typography variant="body2" color="text.secondary">
                Private project (group {row.groupId})
            </Typography>
        );
    }
    return (
        <Link component={RouterLink} to={`/projects/${row.project._id}`} underline="hover" variant="body2">
            {row.project.name}
        </Link>
    );
}

function ProjectUsageTable({ rows }: { rows: ProjectUsageRow[] }) {
    return (
        <TableContainer>
            <Table size="small" aria-label="Usage by project">
                <TableHead>
                    <TableRow>
                        <TableCell>Project</TableCell>
                        <TableCell sx={numberCellSx}>Total walltime</TableCell>
                        <TableCell sx={numberCellSx}>Jobs</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row) => (
                        <TableRow key={row.groupId}>
                            <TableCell sx={{ minWidth: 0 }}>
                                <ProjectName row={row} />
                            </TableCell>
                            <TableCell sx={numberCellSx}>{row.hours.toFixed(1)} hours</TableCell>
                            <TableCell sx={numberCellSx}>{row.jobs.toLocaleString()}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

/** Walltime and job count per project, from `resource.stats.projects`. Shown to resource admins only. */
function ResourceProjectUsage({ resource }: { resource: IResource }) {
    const { auth } = useAuth();
    const groupIds = (resource.stats?.projects ?? []).map((entry) => entry._id);
    const { data: projects, isLoading } = useQuery(
        projectQueries.byGroupIds.ids(groupIds, { admin: isPlatformAdmin(auth.payload) })
    );
    const { rows, hiddenCount } = buildProjectUsageRows(resource.stats, projects);

    let body = <ProjectUsageTable rows={rows} />;
    if (groupIds.length > 0 && isLoading) body = <Skeleton variant="rounded" height={160} />;
    else if (rows.length === 0) {
        body = (
            <Typography variant="body2" color="text.secondary">
                No project has used more than {MIN_PROJECT_HOURS} hours on this resource yet.
            </Typography>
        );
    }

    return (
        <PageSection
            title="Usage by project"
            description={`Projects that have used more than ${MIN_PROJECT_HOURS} hours on this resource. Only resource admins can see this.`}
        >
            {body}
            {hiddenCount > 0 && rows.length > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                    {hiddenCount} more {hiddenCount === 1 ? 'project has' : 'projects have'} used {MIN_PROJECT_HOURS}{' '}
                    hours or less.
                </Typography>
            )}
        </PageSection>
    );
}

export default ResourceProjectUsage;
