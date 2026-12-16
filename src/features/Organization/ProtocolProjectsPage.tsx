import { useState } from 'react';
import {
    Alert,
    Chip,
    CircularProgress,
    Link,
    MenuItem,
    Paper,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TablePagination,
    TableRow,
    TextField,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink, useParams } from 'react-router-dom';
import Breadcrumbs from '@/ui/Breadcrumbs';
import OrganizationTrail from '@/domains/organization/OrganizationTrail';
import { trailItems } from '@/domains/organization/organizationPath';
import Page from '@/ui/Layout/Page';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import { redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import { organizationQueries } from '@/domains/organization/organizationQueries';
import { ProtocolProjectsSort, protocolQueries } from '@/domains/protocol/protocolQueries';
import { isStaleSignInError } from '@/lib/queryRetry';
import { projectsBreadcrumbs, protocolTrailTail } from './ProtocolEditPage.helpers';
import { sessionsText } from './ProtocolProjectsPage.helpers';

const SORTS: { value: ProtocolProjectsSort; label: string }[] = [
    { value: 'name', label: 'Name' },
    { value: 'older', label: 'Older versions first' },
    { value: 'flagged', label: 'Most flagged first' },
    { value: 'last', label: 'Latest session first' },
];

/** Every project that uses a protocol: which version each visit type pins, and how its sessions did. */
function ProtocolProjectsPage() {
    const { organizationId = '', protocolId = '' } = useParams();
    const [q, setQ] = useState('');
    const [sort, setSort] = useState<ProtocolProjectsSort>('name');
    const [page, setPage] = useState(0);
    const [limit, setLimit] = useState(25);
    const protocol = useQuery(protocolQueries.detail(protocolId));
    const organization = useQuery(protocolQueries.byOrganization(organizationId));
    const parentId = organization.data?.organization.parent;
    const parent = useQuery(organizationQueries.detail(parentId));
    const path = useQuery(organizationQueries.path(organizationId));
    const list = useQuery(protocolQueries.projects(protocolId, { q, sort, skip: page * limit, limit }));

    if (protocol.isLoading || organization.isLoading) {
        return (
            <Page>
                <CircularProgress size={24} />
            </Page>
        );
    }
    if (
        isStaleSignInError(protocol.error) ||
        isStaleSignInError(organization.error) ||
        isStaleSignInError(list.error)
    ) {
        return (
            <Page>
                <SignInExpiredAlert onSignIn={redirectToBrainlifeLogin} />
            </Page>
        );
    }
    if (protocol.isError || organization.isError || !protocol.data) {
        return (
            <Page>
                <Alert severity="error">There was an error loading this protocol.</Alert>
            </Page>
        );
    }

    const current = protocol.data.current_version;
    const breadcrumbs = projectsBreadcrumbs({
        organization: organization.data?.organization,
        parent: parentId ? { id: parentId, name: parent.data?.name } : null,
        protocol: protocol.data,
    });

    return (
        <Page>
            <Stack spacing={2}>
                {path.data ? (
                    <OrganizationTrail
                        items={trailItems(path.data, { tail: protocolTrailTail(organizationId, protocol.data, true) })}
                    />
                ) : (
                    <Breadcrumbs breadcrumbs={breadcrumbs} keepCase />
                )}
                <Typography variant="h6">Projects using {protocol.data.name}</Typography>
                <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap">
                    <TextField
                        size="small"
                        label="Find a project or visit type"
                        value={q}
                        onChange={(e) => {
                            setQ(e.target.value);
                            setPage(0);
                        }}
                        inputProps={{ maxLength: 100 }}
                        sx={{ minWidth: 260 }}
                    />
                    <TextField
                        select
                        size="small"
                        label="Sort"
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value as ProtocolProjectsSort);
                            setPage(0);
                        }}
                        sx={{ minWidth: 200 }}
                    >
                        {SORTS.map((s) => (
                            <MenuItem key={s.value} value={s.value}>
                                {s.label}
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>
                {list.isError ? <Alert severity="error">There was an error loading the projects.</Alert> : null}
                {list.data ? (
                    <Paper elevation={0} sx={{ overflowX: 'auto' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Project</TableCell>
                                    <TableCell>Visit types</TableCell>
                                    <TableCell>Last session</TableCell>
                                    <TableCell>Sessions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {list.data.projects.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <Typography variant="body2" color="text.secondary">
                                                {q.trim()
                                                    ? 'No project matches.'
                                                    : 'No project you can see uses this protocol.'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : null}
                                {list.data.projects.map((p) => (
                                    <TableRow key={p._id}>
                                        <TableCell>
                                            <Link component={RouterLink} to={`/projects/${p._id}`}>
                                                {p.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <Stack direction="row" spacing={0.5} useFlexGap flexWrap="wrap">
                                                {p.entries.map((e) => (
                                                    <Chip
                                                        key={e.label}
                                                        size="small"
                                                        variant="outlined"
                                                        color={e.version < current ? 'warning' : 'default'}
                                                        label={`${e.label} · v${e.version}${e.version < current ? ' (older)' : ''}`}
                                                    />
                                                ))}
                                            </Stack>
                                        </TableCell>
                                        <TableCell>
                                            {p.last_report ? new Date(p.last_report).toLocaleDateString() : 'None yet'}
                                        </TableCell>
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                color={p.sessions.flagged ? 'warning.main' : 'text.primary'}
                                            >
                                                {sessionsText(p.sessions)}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <TablePagination
                            component="div"
                            count={list.data.count}
                            page={page}
                            onPageChange={(_, next) => setPage(next)}
                            rowsPerPage={limit}
                            rowsPerPageOptions={[25, 50, 100]}
                            onRowsPerPageChange={(e) => {
                                setLimit(Number(e.target.value));
                                setPage(0);
                            }}
                        />
                    </Paper>
                ) : (
                    <CircularProgress size={24} />
                )}
                {list.data?.hidden ? (
                    <Typography variant="body2" color="text.secondary">
                        {list.data.hidden === 1
                            ? "1 more project uses this protocol. It's private, so you can't see it."
                            : `${list.data.hidden} more projects use this protocol. They're private, so you can't see them.`}
                    </Typography>
                ) : null}
            </Stack>
        </Page>
    );
}

export default ProtocolProjectsPage;
