import { Button, Chip, FormControl, InputLabel, MenuItem, Select, Stack, Typography } from '@mui/material';
import type { FilterOp, ParticipantFilter } from '../ProjectDashboard.helpers';
import type { DashboardControls } from '../hooks/useDashboardControls';

const NONE = '__none__';
// Filters are no longer added here; a shared link can still carry them, so they stay visible and removable.
const OPS: { op: FilterOp; label: string }[] = [
    { op: 'eq', label: '=' },
    { op: 'ne', label: '!=' },
    { op: 'lt', label: '<' },
    { op: 'lte', label: '<=' },
    { op: 'gt', label: '>' },
    { op: 'gte', label: '>=' },
    { op: 'notMissing', label: 'has a value' },
];

const opLabel = (op: FilterOp) => OPS.find((o) => o.op === op)?.label ?? op;

function describe(f: ParticipantFilter): string {
    return f.op === 'notMissing' ? `${f.column} has a value` : `${f.column} ${opLabel(f.op)} ${f.value ?? ''}`;
}

export default function DashboardControlBar({ controls }: { controls: DashboardControls }) {
    const { participantsAvailable, columns, splitColumn, filters, session, sessions, hasSessions } = controls;
    const showSessions = hasSessions && sessions.length > 0;
    if (!participantsAvailable && !showSessions) return null;

    const handleClear = () => {
        controls.setSplitColumn(null);
        controls.setFilters([]);
        controls.setHighlightedSubject(null);
    };
    const handleRemove = (i: number) => controls.setFilters(filters.filter((_, j) => j !== i));
    const dirty = !!splitColumn || filters.length > 0 || !!controls.highlightedSubject;

    return (
        <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap', alignItems: 'center' }}>
            {participantsAvailable && (
                <>
                    <FormControl size="small" sx={{ minWidth: 160 }}>
                        <InputLabel id="split-label">Split by</InputLabel>
                        <Select
                            labelId="split-label"
                            label="Split by"
                            value={splitColumn ?? NONE}
                            onChange={(e) => controls.setSplitColumn(e.target.value === NONE ? null : e.target.value)}
                        >
                            <MenuItem value={NONE}>None</MenuItem>
                            {columns.map((c) => (
                                <MenuItem key={c} value={c}>
                                    {c}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {filters.map((f, i) => (
                        <Chip
                            key={`${i}-${describe(f)}`}
                            size="small"
                            label={describe(f)}
                            onDelete={() => handleRemove(i)}
                        />
                    ))}
                </>
            )}
            {showSessions && (
                <FormControl size="small" sx={{ minWidth: 140 }}>
                    <InputLabel id="session-label">Session</InputLabel>
                    <Select
                        labelId="session-label"
                        label="Session"
                        value={session}
                        onChange={(e) => controls.setSession(e.target.value)}
                    >
                        <MenuItem value="first">First</MenuItem>
                        <MenuItem value="all">All</MenuItem>
                        {sessions.map((s) => (
                            <MenuItem key={s} value={s}>
                                {s}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            )}
            {showSessions && session === 'all' && (
                <Typography variant="caption" color="text.secondary">
                    All sessions: bands mix sessions of the same subject
                </Typography>
            )}
            {dirty && (
                <Button size="small" onClick={handleClear}>
                    Clear
                </Button>
            )}
        </Stack>
    );
}
