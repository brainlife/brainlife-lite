import { useState } from 'react';
import { Alert, Box, Button, Chip, Skeleton, Stack, Typography } from '@mui/material';
import { isAxiosError } from 'axios';
import { useQueries, useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';
import SignInExpiredAlert from '@/ui/SignInExpiredAlert';
import PageSection from '@/ui/Layout/PageSection';
import ProtocolViewModal from '@/domains/protocol/ProtocolViewModal';
import { complianceQueries, IComplianceReportRow } from '@/domains/compliance/complianceQueries';
import { IProject } from '@/domains/project/Project.model';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import useProjectPrivileges from '@/domains/project/useProjectPrivileges';
import { useAuth } from '@/app/AuthContext';
import { isPlatformAdmin, redirectToBrainlifeLogin } from '@/app/AuthContext.helpers';
import {
    cardMode,
    retryUnlessGone,
    REMOVED_PROTOCOL,
    statusChip,
    summaryText,
    visitTypeRows,
} from './CardProtocolCompliance.helpers';
import { isStaleSignInError } from '@/lib/queryRetry';
import ComplianceReportModal, { sessionName } from './ComplianceReportModal';

const PAGE_SIZE = 20;

function ComplianceReportList({
    reports,
    isLoading,
    isError,
    error,
    onReportOpen,
}: {
    reports: IComplianceReportRow[];
    isLoading: boolean;
    isError: boolean;
    error: unknown;
    onReportOpen: (report: IComplianceReportRow) => void;
}) {
    if (isLoading) return <Skeleton variant="rounded" height={80} />;
    if (isStaleSignInError(error)) return <SignInExpiredAlert onSignIn={redirectToBrainlifeLogin} />;
    if (isError) return <Alert severity="info">Could not load the compliance reports.</Alert>;
    if (reports.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No sessions have been checked yet.
            </Typography>
        );
    }
    return (
        <Stack spacing={0.5} component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {reports.map((report) => {
                const chip = statusChip(report.status);
                return (
                    <Stack
                        key={report._id}
                        component="li"
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                    >
                        <Button size="small" onClick={() => onReportOpen(report)}>
                            {sessionName(report.session)}
                        </Button>
                        <Chip size="small" variant="outlined" label={report.label} />
                        <Chip size="small" color={chip.color} label={chip.label} />
                        <Typography variant="body2" color="text.secondary">
                            {summaryText(report.summary)}
                        </Typography>
                    </Stack>
                );
            })}
        </Stack>
    );
}

export default function CardProtocolCompliance({ project }: { project: IProject }) {
    const projectId = project._id;
    const { auth } = useAuth();
    const privileges = useProjectPrivileges(projectId, auth.payload.sub?.toString());
    const roles = { ...privileges, isAdmin: privileges.isAdmin || isPlatformAdmin(auth.payload) };
    const entries = project.protocols ?? [];
    const mode = cardMode({ ...roles, hasProtocols: entries.length > 0 });
    const [page, setPage] = useState(0);
    const [viewing, setViewing] = useState<string | null>(null);
    const [opened, setOpened] = useState<IComplianceReportRow | null>(null);

    const names = useQueries({
        queries: entries.map((entry) => ({
            ...protocolQueries.detail(entry.protocol, entry.version),
            enabled: mode === 'full',
            retry: retryUnlessGone,
        })),
    });
    const list = useQuery({
        ...complianceQueries.list(projectId, { latest: true, limit: PAGE_SIZE, skip: page * PAGE_SIZE }),
        enabled: mode === 'full',
    });

    if (mode === 'hidden') return null;

    // one lookup per visit type, by position: the same protocol can sit under two labels with different versions
    const rows = entries.map((entry, index) => {
        const lookup = names[index];
        const name = lookup?.data?.name;
        const row = visitTypeRows([entry], { [entry.protocol]: name ?? null })[0];
        if (name || !lookup) return { ...row, text: `${row.name} v${row.version}` };
        if (lookup.isError && isAxiosError(lookup.error) && lookup.error.response?.status === 404) {
            return { ...row, text: `${REMOVED_PROTOCOL} v${row.version}` };
        }
        if (lookup.isError || lookup.data === null) return { ...row, text: 'Protocol unavailable' };
        return { ...row, text: null };
    });
    const viewed = viewing === null ? null : rows.find((row) => row.label === viewing);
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
                            {row.text === null ? (
                                <Skeleton width={120} />
                            ) : (
                                <Typography variant="body2">{row.text}</Typography>
                            )}
                            <Button size="small" onClick={() => setViewing(row.label)}>
                                View
                            </Button>
                            {roles.isAdmin || roles.isMember ? (
                                <Button
                                    size="small"
                                    component={RouterLink}
                                    to={`/projects/${projectId}/protocols/${encodeURIComponent(row.label)}/check`}
                                >
                                    Check a session
                                </Button>
                            ) : null}
                        </Stack>
                    ))}
                </Stack>
                <ComplianceReportList
                    reports={reports}
                    isLoading={list.isLoading}
                    isError={list.isError}
                    error={list.error}
                    onReportOpen={setOpened}
                />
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
                    canCheckSessions={roles.isAdmin || roles.isMember}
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
