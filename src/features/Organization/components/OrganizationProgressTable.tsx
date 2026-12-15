import { useState } from 'react';
import {
    Box,
    Link,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    TableSortLabel,
    Typography,
} from '@mui/material';
import prettyBytes from 'pretty-bytes';
import { Link as RouterLink } from 'react-router-dom';
import { LevelIcon } from '@/domains/organization/OrganizationLevel';
import type { IOrganizationSummaryRow } from '@/domains/organization/organizationQueries';
import { RowSort, rowPath, sessionShares, sessionsText, sortRows } from './OrganizationOverview.helpers';
import ShareBar from './ShareBar';

const COLUMNS: { key: RowSort | null; label: string; align?: 'right' }[] = [
    { key: 'name', label: 'Name' },
    { key: 'sessions', label: 'Scan sessions' },
    { key: 'last', label: 'Last session' },
    { key: null, label: 'Subjects', align: 'right' },
    { key: 'storage', label: 'Storage', align: 'right' },
    { key: 'compute', label: 'Compute', align: 'right' },
    { key: null, label: 'Jobs', align: 'right' },
];

const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString() : '—');

/** Study progress, one row per lab (on a center) or per project (on a lab): sessions, data, compute and jobs. */
function OrganizationProgressTable({ rows, kind }: { rows: IOrganizationSummaryRow[]; kind: 'lab' | 'center' }) {
    const [sort, setSort] = useState<RowSort>('name');
    const sortedRows = sortRows(rows, sort);
    return (
        <Paper elevation={0} sx={{ px: 2, py: 1.5, overflowX: 'auto' }}>
            <Typography variant="h6">{kind === 'center' ? 'Labs in this center' : 'Projects in this lab'}</Typography>
            <Typography variant="caption" color="text.secondary">
                {kind === 'center'
                    ? 'Each lab with its projects added up, then projects filed directly under the center'
                    : 'Each project: scan sessions checked against their protocol, data stored, compute used'}
            </Typography>
            <Table size="small" sx={{ mt: 1 }}>
                <TableHead>
                    <TableRow>
                        {COLUMNS.map((column) => (
                            <TableCell key={column.label} align={column.align}>
                                {column.key ? (
                                    <TableSortLabel
                                        active={sort === column.key}
                                        direction={column.key === 'name' ? 'asc' : 'desc'}
                                        onClick={() => setSort(column.key as RowSort)}
                                    >
                                        {column.label}
                                    </TableSortLabel>
                                ) : (
                                    column.label
                                )}
                            </TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {sortedRows.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={COLUMNS.length}>
                                <Typography variant="body2" color="text.secondary">
                                    {kind === 'center' ? 'No labs yet.' : 'No projects filed under this lab yet.'}
                                </Typography>
                            </TableCell>
                        </TableRow>
                    ) : null}
                    {sortedRows.map((row) => (
                        <TableRow key={`${row.kind}-${row.id}`} hover>
                            <TableCell sx={{ maxWidth: 260 }}>
                                <Stack direction="row" spacing={0.5} alignItems="center">
                                    <LevelIcon kind={row.kind} />
                                    <Link component={RouterLink} to={rowPath(row)} noWrap>
                                        {row.name}
                                    </Link>
                                </Stack>
                                <Typography variant="caption" color="text.secondary" noWrap component="div">
                                    {row.kind === 'lab'
                                        ? `lab · ${row.projects} ${row.projects === 1 ? 'project' : 'projects'}`
                                        : row.admins.join(', ') || 'project'}
                                    {kind === 'center' && row.kind === 'project'
                                        ? ' · filed directly under the center'
                                        : ''}
                                </Typography>
                            </TableCell>
                            <TableCell sx={{ minWidth: 180 }}>
                                <Typography
                                    variant="body2"
                                    color={row.sessions.flagged ? 'warning.main' : 'text.primary'}
                                    noWrap
                                >
                                    {sessionsText(row.sessions)}
                                </Typography>
                                <Box sx={{ mt: 0.5 }}>
                                    <ShareBar parts={sessionShares(row.sessions)} />
                                </Box>
                            </TableCell>
                            <TableCell sx={{ whiteSpace: 'nowrap' }}>{day(row.last_session)}</TableCell>
                            <TableCell align="right">{row.datasets.subjects_summed.toLocaleString()}</TableCell>
                            <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                {prettyBytes(row.datasets.size)}
                            </TableCell>
                            <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                {row.compute_hours.toLocaleString()} h
                            </TableCell>
                            <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                                <Typography variant="body2" component="span">
                                    {row.jobs.running} running
                                </Typography>
                                {row.jobs.failed ? (
                                    <Typography variant="body2" component="span" color="error.main">
                                        {` · ${row.jobs.failed} failed`}
                                    </Typography>
                                ) : null}
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Paper>
    );
}

export default OrganizationProgressTable;
