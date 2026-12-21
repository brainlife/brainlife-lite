import { useMemo, useState } from 'react';
import { Alert, Button, Chip, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import BaseModal from '@/ui/Layout/BaseModal';
import { DicompareEmbed, DicompareView } from '@/ui/DicompareEmbed';
import { complianceQueries, IComplianceReportRow } from '@/domains/compliance/complianceQueries';
import useDecideComplianceReport from '@/domains/compliance/useDecideComplianceReport';
import { protocolQueries } from '@/domains/protocol/protocolQueries';
import { canDecide, retryUnlessGone, statusChip, summaryText } from './CardProtocolCompliance.helpers';

interface Props {
    projectId: string;
    row: IComplianceReportRow;
    roles: { isAdmin: boolean; isMember: boolean };
    onClose: () => void;
}

export const sessionName = (s: IComplianceReportRow['session']) =>
    `sub-${s.subject}${s.session ? ` / ses-${s.session}` : ''}`;

function StoredResults({
    view,
    isLoading,
    isError,
    protocolGone,
}: {
    view: DicompareView | null;
    isLoading: boolean;
    isError: boolean;
    protocolGone: boolean;
}) {
    if (isLoading) return <CircularProgress size={24} />;
    if (isError) return <Alert severity="error">There was an error loading this report.</Alert>;
    if (!view) return <Alert severity="info">You don't have access to this report.</Alert>;
    return (
        <>
            {protocolGone && (
                <Alert severity="info">
                    The protocol for this visit type is no longer available; showing the stored results.
                </Alert>
            )}
            <DicompareEmbed view={view} />
        </>
    );
}

function ComplianceReportModal({ projectId, row, roles, onClose }: Props) {
    const report = useQuery(complianceQueries.detail(projectId, row._id));
    const protocol = useQuery({ ...protocolQueries.detail(row.protocol, row.version), retry: retryUnlessGone });
    const decide = useDecideComplianceReport(projectId);
    const [note, setNote] = useState(row.note ?? '');
    const chip = statusChip(row.status);
    const mayDecide = canDecide(roles, row);
    const protocolGone = !protocol.isLoading && (protocol.isError || !protocol.data);
    // Without a readable protocol the stored results still draw, against an empty schema.
    const loadedSchema = protocol.data?.version.schema;

    const view = useMemo<DicompareView | null>(() => {
        const schema = loadedSchema ?? (protocolGone ? {} : undefined);
        return report.data && schema !== undefined
            ? { kind: 'report', schema, complianceResults: report.data.report.complianceResults }
            : null;
    }, [report.data, loadedSchema, protocolGone]);

    const submit = (status: 'accepted' | 'rejected') =>
        decide.mutate({ reportId: row._id, status, note: note.trim() }, { onSuccess: onClose });

    const loading = report.isLoading || protocol.isLoading;
    const decided = row.status === 'accepted' || row.status === 'rejected';

    return (
        <BaseModal
            open
            onClose={onClose}
            maxWidth="lg"
            title={`${row.label}: ${sessionName(row.session)}`}
            body={
                <Stack spacing={1.5}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                        <Chip size="small" color={chip.color} label={chip.label} />
                        <Typography variant="body2" color="text.secondary">
                            {summaryText(row.summary)}
                        </Typography>
                    </Stack>
                    {row.note && (
                        <Alert severity="info">
                            {row.status === 'accepted' ? 'Accepted' : 'Rejected'} with the note: {row.note}
                        </Alert>
                    )}
                    <StoredResults
                        view={view}
                        isLoading={loading}
                        isError={report.isError}
                        protocolGone={protocolGone}
                    />
                    {mayDecide && (
                        <TextField
                            label="Note"
                            size="small"
                            multiline
                            minRows={2}
                            required
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            inputProps={{ maxLength: 2000 }}
                            helperText="Say why this session is accepted or rejected."
                        />
                    )}
                    {decide.isError && <Alert severity="error">The decision could not be saved. Try again.</Alert>}
                </Stack>
            }
            actions={
                <>
                    {mayDecide && (
                        <>
                            <Button
                                color="error"
                                disabled={!note.trim() || decide.isPending}
                                onClick={() => submit('rejected')}
                            >
                                {decided ? 'Change to rejected' : 'Reject'}
                            </Button>
                            <Button
                                variant="contained"
                                disabled={!note.trim() || decide.isPending}
                                onClick={() => submit('accepted')}
                            >
                                {decided ? 'Change to accepted' : 'Accept'}
                            </Button>
                        </>
                    )}
                    <Button onClick={onClose}>Close</Button>
                </>
            }
        />
    );
}

export default ComplianceReportModal;
