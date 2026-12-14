import { legacyBrainlifeStringToColor } from '@/domains/datatype/Datatype.helpers';
import { CHIP_STYLES } from '@/domains/datatype/DatatypeNext';
import DatatypeOutlineChip from '@/domains/datatype/DatatypeOutlineChip';
import InputDebounced from '@/ui/InputDebounced';
import { DatatypeAppRole, getDatatypeAppRole } from '@/features/Datatypes/DatatypePage.helpers';
import { appQueries } from '@/domains/app/appQueries';
import { IDataType } from '@/domains/datatype/Datatype.model';
import { IApp } from '@/domains/app/App.model';
import { formatDatatypeToShortName } from '@/domains/datatype/Datatype.helpers';
import {
    Alert,
    Box,
    Chip,
    FormControl,
    InputAdornment,
    InputLabel,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    Tooltip,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { ReactNode, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

const roleLabel: Record<DatatypeAppRole, string> = {
    input: 'Apps that take this datatype as input',
    output: 'Apps that produce this datatype as output',
    both: 'Apps that both take and produce this datatype',
};

const maxVisibleIoItems = 4;

const sideTagSx = {
    height: 20,
    maxWidth: 140,
    borderRadius: '6px',
    typography: 'caption',
    '& .MuiChip-label': {
        px: 0.7,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
} as const;

function getIoChips(items: IApp['inputs'] | IApp['outputs']) {
    return items.flatMap((item, index) => {
        const datatype = typeof item.datatype === 'string' ? undefined : (item.datatype as IDataType);
        const name = datatype?.name || (typeof item.datatype === 'string' ? item.datatype : '');
        if (!name) return [];
        const tags = (item.datatype_tags ?? []).filter(Boolean);
        const idPrefix = item.id ? `${item.id}: ` : '';
        return [
            {
                key: item.id || item._id || `${name}-${index}`,
                label: formatDatatypeToShortName(name),
                title: `${idPrefix}${name}${tags.length > 0 ? ` (${tags.join(', ')})` : ''}`,
                color: legacyBrainlifeStringToColor(name),
            },
        ];
    });
}

function SideCell({ label, children }: { label: string; children: ReactNode }) {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: { xs: 'row', md: 'column' },
                alignItems: { xs: 'center', md: 'flex-start' },
                alignSelf: 'stretch',
                gap: 0.5,
                px: { xs: 1.5, md: 1 },
                width: { xs: '100%', md: 110, lg: 150 },
                flexShrink: 0,
                overflow: 'hidden',
            }}
        >
            <Typography
                variant="caption"
                color="text.secondary"
                sx={{ flexShrink: 0, textTransform: 'uppercase', minWidth: { xs: 64, md: 0 } }}
            >
                {label}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 0.4, minWidth: 0 }}>
                {children}
            </Box>
        </Box>
    );
}

function IoSideCell({ label, items }: { label: string; items: IApp['inputs'] | IApp['outputs'] }) {
    const chips = getIoChips(items);
    const visibleChips = chips.slice(0, maxVisibleIoItems);
    const hiddenChips = chips.slice(maxVisibleIoItems);

    return (
        <SideCell label={label}>
            {visibleChips.map((chip) => (
                <DatatypeOutlineChip
                    key={chip.key}
                    label={chip.label}
                    color={chip.color}
                    title={chip.title}
                    chipStyle={CHIP_STYLES.sm}
                />
            ))}
            {hiddenChips.length > 0 && (
                <Tooltip title={hiddenChips.map((chip) => chip.label).join(', ')}>
                    <Chip label={`+${hiddenChips.length}`} size="small" variant="outlined" sx={sideTagSx} />
                </Tooltip>
            )}
            {chips.length === 0 && (
                <Typography variant="caption" color="text.secondary">
                    None
                </Typography>
            )}
        </SideCell>
    );
}

function DatatypeApps({ datatypeId }: { datatypeId: string }) {
    const [nameSearch, setNameSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<DatatypeAppRole | 'all'>('all');
    const { data: apps, isLoading, isError } = useQuery(appQueries.list());

    const datatypeApps = useMemo(() => {
        return (apps ?? [])
            .flatMap((app) => {
                const role = getDatatypeAppRole(app, datatypeId);
                return role ? [{ app, role }] : [];
            })
            .sort((left, right) => (left.app.name ?? '').localeCompare(right.app.name ?? ''));
    }, [apps, datatypeId]);

    const matchingApps = useMemo(() => {
        const normalizedSearch = nameSearch.trim().toLowerCase();
        return datatypeApps.filter(({ app, role }) => {
            if (roleFilter !== 'all' && role !== roleFilter) return false;
            if (!normalizedSearch) return true;
            const name = app.name?.toLowerCase() ?? '';
            const description = (app.desc_override || app.desc || '').toLowerCase();
            return name.includes(normalizedSearch) || description.includes(normalizedSearch);
        });
    }, [datatypeApps, nameSearch, roleFilter]);

    if (isError) {
        return <Alert severity="error">There was an error loading apps for this datatype.</Alert>;
    }

    if (isLoading) {
        return <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />;
    }

    if (datatypeApps.length === 0) {
        return (
            <Typography variant="body2" color="text.secondary">
                No apps use this datatype.
            </Typography>
        );
    }

    return (
        <Stack>
            <Stack direction="row" spacing={1} alignItems="center" my={1}>
                <InputDebounced
                    fullWidth
                    size="small"
                    debounceMs={250}
                    value={nameSearch}
                    onDebouncedChange={setNameSearch}
                    placeholder="Search apps..."
                    sx={{ flex: 1, minWidth: 0 }}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search size={16} />
                                </InputAdornment>
                            ),
                        },
                    }}
                />
                <FormControl size="small" sx={{ minWidth: 148 }}>
                    <InputLabel id="filter-apps-label">Filter apps</InputLabel>
                    <Select
                        value={roleFilter}
                        onChange={(event) => setRoleFilter(event.target.value as DatatypeAppRole | 'all')}
                        aria-label="Filter apps by role"
                        label="Filter apps"
                    >
                        <MenuItem value="all">All</MenuItem>
                        <MenuItem value="input">{roleLabel.input}</MenuItem>
                        <MenuItem value="output">{roleLabel.output}</MenuItem>
                        <MenuItem value="both">{roleLabel.both}</MenuItem>
                    </Select>
                </FormControl>
            </Stack>
            {matchingApps.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                    No apps match your filters.
                </Typography>
            ) : (
                <Box sx={{ maxHeight: 360, overflow: 'auto' }} className="sleek-scrollbar">
                    <Stack spacing={0.75}>
                        {matchingApps.map(({ app }) => (
                            <Box
                                key={app._id}
                                component={RouterLink}
                                to={`/apps/${app._id}`}
                                sx={{
                                    display: 'flex',
                                    alignItems: 'stretch',
                                    flexDirection: { xs: 'column', md: 'row' },
                                    overflow: 'hidden',
                                    pb: 0.5,
                                    maxWidth: '100%',
                                    borderRadius: 1,
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    bgcolor: 'surfaceMuted',
                                    '&:hover': { bgcolor: 'surfaceMutedHover' },
                                }}
                            >
                                <Stack spacing={0.35} sx={{ flex: 1, minWidth: 0, px: 1.5, py: 0.75 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                        {app.removed && (
                                            <Chip
                                                size="small"
                                                label="Removed"
                                                color="warning"
                                                sx={{ flexShrink: 0, borderRadius: '4px' }}
                                            />
                                        )}
                                        <Typography variant="body2" sx={{ minWidth: 0, wordBreak: 'break-word' }}>
                                            {app.name}
                                        </Typography>
                                    </Box>
                                    {(app.desc_override || app.desc) && (
                                        <Typography variant="caption" color="text.secondary" className="line-clamp-2">
                                            {app.desc_override || app.desc}
                                        </Typography>
                                    )}
                                </Stack>
                                <IoSideCell label="Inputs" items={app.inputs ?? []} />
                                <IoSideCell label="Outputs" items={app.outputs ?? []} />
                            </Box>
                        ))}
                    </Stack>
                </Box>
            )}
        </Stack>
    );
}

export default DatatypeApps;
