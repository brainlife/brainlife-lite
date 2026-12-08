import AddIcon from '@mui/icons-material/Add';
import {
    Button,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Popover,
    Select,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useState } from 'react';
import type { FilterOp, ParticipantFilter } from '../ProjectDashboard.helpers';
import type { DashboardControls } from '../hooks/useDashboardControls';

const NONE = '__none__';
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

function AddFilter({ columns, onAdd }: { columns: string[]; onAdd: (f: ParticipantFilter) => void }) {
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [column, setColumn] = useState('');
    const [op, setOp] = useState<FilterOp>('eq');
    const [value, setValue] = useState('');
    const needsValue = op !== 'notMissing';

    const handleAdd = () => {
        const numeric = value.trim() !== '' && Number.isFinite(Number(value));
        onAdd({ column, op, ...(needsValue ? { value: numeric ? Number(value) : value } : {}) });
        setAnchor(null);
        setValue('');
    };

    return (
        <>
            <Button size="small" startIcon={<AddIcon />} onClick={(e) => setAnchor(e.currentTarget)}>
                Filter
            </Button>
            <Popover open={!!anchor} anchorEl={anchor} onClose={() => setAnchor(null)}>
                <Stack spacing={1.5} sx={{ p: 2, width: 260 }}>
                    <FormControl size="small">
                        <InputLabel id="filter-column-label">Column</InputLabel>
                        <Select
                            labelId="filter-column-label"
                            label="Column"
                            value={column}
                            onChange={(e) => setColumn(e.target.value)}
                        >
                            {columns.map((c) => (
                                <MenuItem key={c} value={c}>
                                    {c}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl size="small">
                        <InputLabel id="filter-op-label">Operator</InputLabel>
                        <Select
                            labelId="filter-op-label"
                            label="Operator"
                            value={op}
                            onChange={(e) => setOp(e.target.value as FilterOp)}
                        >
                            {OPS.map((o) => (
                                <MenuItem key={o.op} value={o.op}>
                                    {o.label}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    {needsValue && (
                        <TextField
                            size="small"
                            label="Value"
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                        />
                    )}
                    <Button variant="contained" disabled={!column || (needsValue && value === '')} onClick={handleAdd}>
                        Add filter
                    </Button>
                </Stack>
            </Popover>
        </>
    );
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
                    <AddFilter columns={columns} onAdd={(f) => controls.setFilters([...filters, f])} />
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
