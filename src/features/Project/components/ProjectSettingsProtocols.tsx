import { useState } from 'react';
import { Button, Alert, ListSubheader, MenuItem, Paper, Select, Stack, TextField, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import EditFormSection from '@/components/Layout/EditFormSection';
import ProtocolViewModal from '@/components/ProtocolViewModal';
import { IProject } from '@/domains/project/Project.model';
import useProjectProtocolsEditor, { MAX_VISIT_TYPES } from '@/features/Project/hooks/useProjectProtocolsEditor';

const GROUPS = [
    { scope: 'project', title: 'This project' },
    { scope: 'lab', title: 'Lab' },
    { scope: 'center', title: 'Center' },
] as const;

function ProjectSettingsProtocols({ project }: { project: IProject }) {
    const ed = useProjectProtocolsEditor(project);
    const [viewing, setViewing] = useState<number | null>(null);
    const viewRow = viewing === null ? null : ed.rows[viewing];
    const hasErrors = ed.rowErrors.some(Boolean);

    return (
        <EditFormSection
            title="Visit types"
            description="Each visit type names the protocol and version that its sessions are checked against, for example 3T baseline."
            showDivider={false}
        >
            {ed.rows.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    No visit types yet.
                </Typography>
            )}
            {ed.rows.map((row, i) => (
                <Paper key={row.key} elevation={0} sx={{ p: 2 }}>
                    <Stack direction="row" spacing={1} alignItems="flex-start" flexWrap="wrap" useFlexGap>
                        <TextField
                            label="Visit type"
                            placeholder="3T baseline"
                            size="small"
                            value={row.label}
                            onChange={(e) => ed.rename(i, e.target.value)}
                            error={!!ed.rowErrors[i]}
                            helperText={ed.rowErrors[i] ?? ' '}
                            sx={{ minWidth: 200 }}
                        />
                        <Select
                            size="small"
                            displayEmpty
                            value={row.protocol}
                            onChange={(e) => ed.selectProtocol(i, e.target.value)}
                            renderValue={(v) =>
                                v ? `${row.name || 'Protocol'}${row.usable ? '' : ' (current)'}` : 'Choose a protocol'
                            }
                            sx={{ minWidth: 240 }}
                        >
                            {!row.usable && row.protocol && (
                                <MenuItem value={row.protocol} disabled>
                                    {`${row.name || 'Protocol'} (current)`}
                                </MenuItem>
                            )}
                            {GROUPS.flatMap(({ scope, title }) => {
                                const list = ed.options.filter((o) => o.scope === scope);
                                return list.length
                                    ? [
                                          <ListSubheader key={scope}>{title}</ListSubheader>,
                                          ...list.map((o) => (
                                              <MenuItem key={o.id} value={o.id}>
                                                  {o.name}
                                              </MenuItem>
                                          )),
                                      ]
                                    : [];
                            })}
                        </Select>
                        <Select
                            size="small"
                            value={row.protocol ? row.version : ''}
                            disabled={!row.protocol}
                            onChange={(e) => ed.selectVersion(i, Number(e.target.value))}
                            sx={{ minWidth: 100 }}
                            inputProps={{ 'aria-label': 'Version' }}
                        >
                            {row.versions.map((v) => (
                                <MenuItem key={v} value={v}>{`v${v}`}</MenuItem>
                            ))}
                        </Select>
                        <Button size="small" disabled={!row.protocol} onClick={() => setViewing(i)}>
                            View
                        </Button>
                        {ed.isSaved(i) ? (
                            <Button
                                size="small"
                                component={RouterLink}
                                to={`/projects/${project._id}/protocols/${encodeURIComponent(row.label.trim())}/check`}
                            >
                                Check a session
                            </Button>
                        ) : null}
                        <Button size="small" color="error" onClick={() => ed.remove(i)}>
                            Remove
                        </Button>
                    </Stack>
                    {!row.usable && (
                        <Typography variant="caption" color="warning.main">
                            No longer available — keep it, or pick another protocol
                        </Typography>
                    )}
                </Paper>
            ))}
            {ed.error && <Alert severity="error">{ed.error}</Alert>}
            <Stack direction="row" spacing={1}>
                <Button size="small" variant="outlined" disabled={!ed.canAdd} onClick={ed.add}>
                    Add visit type
                </Button>
                <Button
                    size="small"
                    variant="contained"
                    disabled={!ed.dirty || hasErrors}
                    onClick={() => void ed.save()}
                >
                    Save visit types
                </Button>
                {ed.dirty && (
                    <Typography variant="caption" color="warning.main" sx={{ alignSelf: 'center' }}>
                        Unsaved visit types
                    </Typography>
                )}
                {!ed.canAdd && (
                    <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                        {`At most ${MAX_VISIT_TYPES} visit types per project`}
                    </Typography>
                )}
            </Stack>
            {viewRow && (
                <ProtocolViewModal
                    protocolId={viewRow.protocol}
                    version={viewRow.version}
                    projectId={viewing !== null && ed.isSaved(viewing) ? project._id : undefined}
                    label={viewing !== null && ed.isSaved(viewing) ? viewRow.label.trim() : undefined}
                    canCheckSessions
                    open
                    onClose={() => setViewing(null)}
                />
            )}
        </EditFormSection>
    );
}

export default ProjectSettingsProtocols;
