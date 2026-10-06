import Datatype from '@/components/Datatype';
import DatatypeNext from '@/components/DatatypeNext';
import InputDebounced from '@/components/InputDebounced';
import { getDatatypeAppRole, DatatypeAppRole } from '@/features/Datatypes/DatatypePage.helpers';
import { appQueries } from '@/hooks/appQueries';
import { IApp, IDataType } from '@/models/App.model';
import {
    Alert,
    Box,
    Chip,
    FormControl,
    InputAdornment,
    MenuItem,
    Select,
    Skeleton,
    Stack,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

const roleLabel: Record<DatatypeAppRole, string> = {
    input: 'Input',
    output: 'Output',
    both: 'Input & output',
};

function AppIOColumn({ label, items }: { label: string; items: IApp['inputs'] | IApp['outputs'] }) {
    return (
        <Box sx={{ flex: '1 1 0', minWidth: 0 }}>
            <Typography variant="caption" color="text.secondary">
                {label}
            </Typography>
            {items.length === 0 ? (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    None
                </Typography>
            ) : (
                <Stack spacing={0.25}>
                    {items.map((item) => {
                        const datatype = typeof item.datatype === 'string' ? undefined : (item.datatype as IDataType);
                        const name = datatype?.name || (typeof item.datatype === 'string' ? item.datatype : '');
                        return (
                            <DatatypeNext
                                key={item.id || item._id || name}
                                name={name}
                                datatypeTags={item.datatype_tags || []}
                                annotations={[]}
                                useShortName
                                size="sm"
                                optional={item.optional}
                                supportsGroupAnalysis={datatype?.groupAnalysis ?? false}
                                supportsValidation={!!datatype?.validator}
                            />
                        );
                    })}
                </Stack>
            )}
        </Box>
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
        <Stack spacing={1.5}>
            <Stack direction="row" spacing={1} alignItems="center">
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
                <FormControl size="small" sx={{ minWidth: 148, flexShrink: 0 }}>
                    <Select
                        value={roleFilter}
                        onChange={(event) => setRoleFilter(event.target.value as DatatypeAppRole | 'all')}
                        aria-label="Filter apps by role"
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
                    <Stack spacing={1}>
                        {matchingApps.map(({ app, role }) => (
                            <Box
                                key={app._id}
                                component={RouterLink}
                                to={`/apps/${app._id}`}
                                sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 0.75,
                                    px: 1.5,
                                    py: 1,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    '&:hover': { borderColor: 'section.apps' },
                                }}
                            >
                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        justifyContent: 'space-between',
                                        gap: 1,
                                    }}
                                >
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography variant="body2" fontWeight={600} noWrap>
                                            {app.name}
                                        </Typography>
                                        {app.removed && (
                                            <Typography variant="caption" color="warning.main">
                                                Removed
                                            </Typography>
                                        )}
                                    </Box>
                                    <Chip
                                        size="small"
                                        variant="outlined"
                                        label={roleLabel[role]}
                                        sx={{ flexShrink: 0 }}
                                    />
                                </Box>
                                <Box sx={{ display: 'flex', width: '100%' }}>
                                    <AppIOColumn label="Inputs" items={app.inputs ?? []} />
                                    <AppIOColumn label="Outputs" items={app.outputs ?? []} />
                                </Box>
                            </Box>
                        ))}
                    </Stack>
                </Box>
            )}
        </Stack>
    );
}

export default DatatypeApps;
