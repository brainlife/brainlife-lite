import CsvDownloadButton from '@/components/CsvDownloadButton';
import PageSection from '@/components/Layout/PageSection';
import { Link, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { Link as RouterLink } from 'react-router-dom';
import useDashboardProjects from '../hooks/useDashboardProjects';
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
function CardProjects() {
    const { projects, isLoading } = useDashboardProjects();

    return (
        <PageSection
            title="Recent projects"
            action={
                <>
                    <CsvDownloadButton
                        filename="brainlife-my-projects.csv"
                        header={[
                            'project',
                            'project_id',
                            'access',
                            'size_bytes',
                            'datasets',
                            'subjects',
                            'finished',
                            'failed',
                            'running',
                            'updated',
                        ]}
                        disabled={isLoading || projects.length === 0}
                        getRows={() =>
                            projects.map((project) => [
                                project.name,
                                project._id,
                                project.access,
                                project.stats?.datasets?.size,
                                project.stats?.datasets?.count,
                                project.stats?.datasets?.subject_count,
                                project.stats?.instances?.finished,
                                project.stats?.instances?.failed,
                                project.stats?.instances?.running,
                                project.update_date ?? project.create_date,
                            ])
                        }
                    />
                    <Link
                        component={RouterLink}
                        to="/projects?scope=mine"
                        variant="body2"
                        underline="hover"
                        sx={{ ml: 1 }}
                    >
                        All projects
                    </Link>
                </>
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
