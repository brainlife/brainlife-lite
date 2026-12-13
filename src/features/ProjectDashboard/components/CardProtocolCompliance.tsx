import { useState } from 'react';
import { Alert, Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { useQueries, useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import PageSection from '@/components/Layout/PageSection';
import ProtocolViewModal from '@/components/ProtocolViewModal';
import { complianceQueries, IComplianceReportRow } from '@/domains/compliance/complianceQueries';
import { IProject } from '@/domains/project/Project.model';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { cardMode, statusChip, summaryText, visitTypeRows } from './CardProtocolCompliance.helpers';
import ComplianceReportModal, { sessionName } from './ComplianceReportModal';

const PAGE_SIZE = 20;

export default function CardProtocolCompliance({ project }: { project: IProject }) {
    const projectId = project._id;
    const roles = useProjectPrivileges(projectId);
    const entries = project.protocols ?? [];
    const mode = cardMode({ ...roles, hasProtocols: entries.length > 0 });
    const [page, setPage] = useState(0);
    const [viewing, setViewing] = useState<string | null>(null);
    const [opened, setOpened] = useState<IComplianceReportRow | null>(null);

    const names = useQueries({
        queries: entries.map((e) => ({ ...protocolQueries.detail(e.protocol, e.version), enabled: mode === 'full' })),
    });
    const list = useQuery({
        ...complianceQueries.list(projectId, { latest: true, limit: PAGE_SIZE, skip: page * PAGE_SIZE }),
        enabled: mode === 'full',
    });

    if (mode === 'hidden') return null;

    const nameById: Record<string, string | null> = {};
    entries.forEach((e, i) => {
        nameById[e.protocol] = names[i]?.data?.name ?? null;
    });
    const rows = visitTypeRows(entries, nameById);
    const viewed = viewing === null ? null : rows.find((r) => r.label === viewing);
    const count = list.data?.count ?? 0;
    const reports = list.data?.reports ?? [];

    let body;
    if (mode !== 'full') {
        body = (
            <Typography variant="body2" color="text.secondary">
                {mode === 'no-protocol-admin'
                    ? 'This project has no protocol yet. Choose one in the project settings to check sessions against it.'
                    : 'This project has no protocol.'}
            </Typography>
        );
    } else {
        body = (
            <Stack spacing={1.5}>
                <Stack spacing={0.5}>
                    {rows.map((row) => (
                        <Stack key={row.label} direction="row" spacing={1} alignItems="center">
                            <Chip size="small" variant="outlined" label={row.label} />
                            <Typography variant="body2">{`${row.name} v${row.version}`}</Typography>
                            <Button size="small" onClick={() => setViewing(row.label)}>
                                View
                            </Button>
                        </Stack>
                    ))}
                </Stack>
                {list.isLoading ? (
                    <Skeleton variant="rounded" height={80} />
                ) : list.isError ? (
                    <Alert severity="info">Could not load the compliance reports.</Alert>
                ) : reports.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                        No sessions have been checked yet.
                    </Typography>
                ) : (
                    <Stack spacing={0.5} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
                        {reports.map((r) => {
                            const chip = statusChip(r.status);
                            return (
                                <Stack
                                    key={r._id}
                                    component="li"
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    flexWrap="wrap"
                                    useFlexGap
                                >
                                    <Button size="small" onClick={() => setOpened(r)}>
                                        {sessionName(r.session)}
                                    </Button>
                                    <Chip size="small" variant="outlined" label={r.label} />
                                    <Chip size="small" color={chip.color} label={chip.label} />
                                    <Typography variant="body2" color="text.secondary">
                                        {summaryText(r.summary)}
                                    </Typography>
                                </Stack>
                            );
                        })}
                    </Stack>
                )}
                {count > PAGE_SIZE && (
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Button size="small" disabled={page === 0} onClick={() => setPage(page - 1)}>
                            Newer
                        </Button>
                        <Typography variant="body2" color="text.secondary">
                            {`${page * PAGE_SIZE + 1}-${Math.min((page + 1) * PAGE_SIZE, count)} of ${count}`}
                        </Typography>
                        <Button
                            size="small"
                            disabled={(page + 1) * PAGE_SIZE >= count}
                            onClick={() => setPage(page + 1)}
                        >
                            Older
                        </Button>
                    </Stack>
                )}
            </Stack>
        );
    }

    return (
        <Box component="section" aria-label="Protocol and compliance">
            <PageSection
                title="Protocol and compliance"
                description="Each session is checked against its visit type's protocol. Newest first."
                action={
                    roles.isAdmin ? (
                        <Button
                            size="small"
                            component={RouterLink}
                            to={`/projects/${projectId}/settings?section=protocols`}
                        >
                            Change
                        </Button>
                    ) : undefined
                }
            >
                <Box sx={{ mt: 1.5 }}>{body}</Box>
            </PageSection>
            {viewed && (
                <ProtocolViewModal
                    open
                    protocolId={viewed.protocolId}
                    version={viewed.version}
                    projectId={projectId}
                    label={viewed.label}
                    onClose={() => setViewing(null)}
                />
            )}
            {opened && (
                <ComplianceReportModal
                    projectId={projectId}
                    row={opened}
                    roles={roles}
                    onClose={() => setOpened(null)}
                />
            )}
        </Box>
    );
}
