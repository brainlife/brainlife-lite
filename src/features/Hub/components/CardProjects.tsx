import PageSection from '@/ui/Layout/PageSection';
import { Link, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardProjects from '@/domains/project/useDashboardProjects';
import ProjectActivityBar from './ProjectActivityBar';

const SHOWN = 6;

function formatDate(date: string | undefined) {
    if (!date) return '';
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
        ? ''
        : parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/** The user's most recently updated projects as compact rows. */
function CardProjects({ userId }: { userId: string | undefined }) {
    const { projects, isLoading } = useDashboardProjects(userId);

    return (
        <PageSection
            title="Recent projects"
            action={
                <Link component={RouterLink} to="/projects?scope=mine" variant="body2" underline="hover">
                    All projects
                </Link>
            }
        >
            {isLoading ? (
                <Skeleton variant="rounded" height={180} />
            ) : projects.length === 0 ? (
                <Typography variant="data" color="text.secondary">
                    You are not a member of any project yet.
                </Typography>
            ) : (
                <Table size="small">
                    <TableHead>
                        <TableRow>
                            <TableCell>Project</TableCell>
                            <TableCell>Activity</TableCell>
                            <TableCell align="right">Data</TableCell>
                            <TableCell align="right">Subjects</TableCell>
                            <TableCell>Updated</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {projects.slice(0, SHOWN).map((project) => (
                            <TableRow key={project._id}>
                                <TableCell sx={{ maxWidth: 220 }}>
                                    <Link
                                        component={RouterLink}
                                        to={`/projects/${project._id}`}
                                        underline="hover"
                                        variant="data"
                                        noWrap
                                        sx={{ display: 'block' }}
                                    >
                                        {project.name}
                                    </Link>
                                </TableCell>
                                <TableCell sx={{ width: 150 }}>
                                    <ProjectActivityBar instances={project.stats?.instances} />
                                </TableCell>
                                <TableCell
                                    align="right"
                                    sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}
                                >
                                    {prettyBytes(project.stats?.datasets?.size ?? 0)}
                                </TableCell>
                                <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                                    {(project.stats?.datasets?.subject_count ?? 0).toLocaleString()}
                                </TableCell>
                                <TableCell sx={{ whiteSpace: 'nowrap', color: 'text.secondary' }}>
                                    {formatDate(project.update_date ?? project.create_date)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </PageSection>
    );
}

export default CardProjects;
