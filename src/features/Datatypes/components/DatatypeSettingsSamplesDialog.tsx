import DatatypeNext from '@/components/DatatypeNext';
import InputDebounced from '@/components/InputDebounced';
import SelectUserProject from '@/components/SelectUserProject';
import useDatasetPagination from '@/features/ProjectData/hooks/useDatasetPagination';
import { getDatasetSourceLabel } from '@/features/ProjectData/ProjectData.helpers';
import { appQueries } from '@/hooks/appQueries';
import { IDatasetLite } from '@/hooks/datasetQueries';
import { IProject } from '@/models/Project.model';
import { formatSubjectSession } from '@/utils/common';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import {
    Box,
    Button,
    Checkbox,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    InputAdornment,
    List,
    ListItemButton,
    ListItemIcon,
    ListSubheader,
    Pagination,
    Stack,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import prettyBytes from 'pretty-bytes';
import { useEffect, useMemo, useState } from 'react';

const PAGE_SIZE = 50;

function DatatypeSettingsSamplesDialog({
    open,
    datatypeId,
    datatypeName,
    existingIds,
    onClose,
    onAdd,
}: {
    open: boolean;
    datatypeId: string;
    datatypeName: string;
    existingIds: string[];
    onClose: () => void;
    onAdd: (datasetIds: string[]) => void;
}) {
    const [project, setProject] = useState<IProject | null>(null);
    const [search, setSearch] = useState('');
    const [selectedIds, setSelectedIds] = useState<string[]>([]);

    useEffect(() => {
        if (!open) return;
        setProject(null);
        setSearch('');
        setSelectedIds([]);
    }, [open]);

    const {
        datasets,
        count,
        pageCount,
        pageIndex,
        setPage,
        isLoading: datasetsLoading,
        isFetching: datasetsFetching,
        isError: datasetsError,
    } = useDatasetPagination(project?._id, {
        filters: { datatype: datatypeId, search },
        initialPageSize: PAGE_SIZE,
        enabled: open,
    });

    const datatypeShortName = formatDatatypeToShortName(datatypeName);
    const existing = new Set(existingIds);

    const toggleDataset = (datasetId: string) => {
        setSelectedIds((current) =>
            current.includes(datasetId) ? current.filter((id) => id !== datasetId) : [...current, datasetId]
        );
    };

    const renderEmptyState = (message: string, color = 'text.secondary') => (
        <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
            <Typography variant="body2" color={color} textAlign="center">
                {message}
            </Typography>
        </Box>
    );

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
            <DialogTitle>
                Add sample {datatypeShortName} Datasets{project ? ` in ${project.name}` : ''}
            </DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ pt: 1 }}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <SelectUserProject
                                size="small"
                                memberships={['owner', 'admin', 'member', 'guest']}
                                value={project?._id}
                                access="public"
                                onChange={(_, next) => {
                                    setProject(next ?? null);
                                    setSearch('');
                                    setSelectedIds([]);
                                }}
                                placeholder="Choose a project"
                            />
                        </Box>
                        {project && (
                            <InputDebounced
                                sx={{ flex: 1 }}
                                size="small"
                                debounceMs={300}
                                value={search}
                                onDebouncedChange={setSearch}
                                placeholder={`Filter ${project.name} by subject or session`}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search size={16} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: datasetsFetching ? (
                                            <InputAdornment position="end">
                                                <CircularProgress size={14} />
                                            </InputAdornment>
                                        ) : undefined,
                                    },
                                }}
                            />
                        )}
                    </Stack>

                    <Box
                        sx={{
                            height: 420,
                            overflow: 'auto',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            opacity: datasetsFetching && !datasetsLoading ? 0.6 : 1,
                            transition: 'opacity 0.15s ease',
                        }}
                        className="sleek-scrollbar"
                    >
                        {!project ? (
                            renderEmptyState('Choose a project to browse its datasets.')
                        ) : datasetsLoading ? (
                            <Box
                                sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            >
                                <CircularProgress size={24} />
                            </Box>
                        ) : datasetsError ? (
                            renderEmptyState('Datasets for this project could not be loaded.', 'error')
                        ) : datasets.length === 0 ? (
                            renderEmptyState(
                                search
                                    ? `No datasets match "${search}".`
                                    : `This project has no ${datatypeShortName} datasets.`
                            )
                        ) : (
                            <DatatypeSampleDatasetList
                                datatypeName={datatypeName}
                                datasets={datasets}
                                existing={existing}
                                selectedIds={selectedIds}
                                onToggle={toggleDataset}
                            />
                        )}
                    </Box>

                    {project && count > 0 && (
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <Typography variant="caption" color="text.secondary">
                                {count.toLocaleString()} dataset{count === 1 ? '' : 's'}
                            </Typography>
                            {pageCount > 1 && (
                                <Pagination
                                    size="small"
                                    count={pageCount}
                                    page={pageIndex + 1}
                                    onChange={(_, value) => setPage(value - 1)}
                                />
                            )}
                        </Stack>
                    )}
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>
                    {selectedIds.length > 0 && `${selectedIds.length} selected`}
                </Typography>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    disabled={selectedIds.length === 0}
                    disableElevation
                    onClick={() => onAdd(selectedIds)}
                >
                    Add selected
                </Button>
            </DialogActions>
        </Dialog>
    );
}

function DatatypeSampleDatasetList({
    datatypeName,
    datasets,
    existing,
    selectedIds,
    onToggle,
}: {
    datatypeName: string;
    datasets: IDatasetLite[];
    existing: Set<string>;
    selectedIds: string[];
    onToggle: (datasetId: string) => void;
}) {
    const { data: apps } = useQuery(appQueries.list());
    const appsMap = useMemo(() => new Map((apps ?? []).map((app) => [app._id, app])), [apps]);
    const subjectSessionGroups = useMemo(() => {
        const groups: { label: string; datasets: IDatasetLite[] }[] = [];
        for (const dataset of datasets) {
            const subject = dataset.meta?.subject || 'No subject';
            const label = formatSubjectSession(subject, dataset.meta?.session);
            const last = groups[groups.length - 1];
            if (last?.label === label) last.datasets.push(dataset);
            else groups.push({ label, datasets: [dataset] });
        }
        return groups;
    }, [datasets]);

    return (
        <List dense disablePadding>
            {subjectSessionGroups.map((group, index) => (
                <li key={group.label}>
                    <Box component="ul" sx={{ p: 0 }}>
                        <ListSubheader
                            sx={{
                                lineHeight: '32px',
                                fontWeight: 600,
                                color: 'text.primary',
                                borderBottom: '1px solid',
                                borderTop: index === 0 ? 'none' : '1px solid',
                                borderColor: 'divider',
                            }}
                        >
                            {group.label}
                        </ListSubheader>
                        {group.datasets.map((dataset) => {
                            const datasetId = dataset._id;
                            if (!datasetId) return null;
                            const alreadyAdded = existing.has(datasetId);
                            return (
                                <ListItemButton
                                    key={datasetId}
                                    disabled={alreadyAdded}
                                    selected={selectedIds.includes(datasetId)}
                                    onClick={() => onToggle(datasetId)}
                                    dense
                                >
                                    <ListItemIcon sx={{ minWidth: 36 }}>
                                        <Checkbox
                                            size="small"
                                            edge="start"
                                            disableRipple
                                            tabIndex={-1}
                                            checked={alreadyAdded || selectedIds.includes(datasetId)}
                                        />
                                    </ListItemIcon>
                                    <Box sx={{ flex: 1, minWidth: 0 }}>
                                        <DatatypeNext
                                            name={datatypeName}
                                            useShortName
                                            size="md"
                                            datatypeTags={dataset.datatype_tags}
                                            annotations={dataset.tags}
                                        />
                                        <Typography variant="caption" color="text.secondary" noWrap component="div">
                                            {getDatasetSourceLabel(dataset, appsMap)}
                                        </Typography>
                                    </Box>
                                    <Stack
                                        direction="row"
                                        spacing={0.5}
                                        alignItems="center"
                                        sx={{ ml: 1, flexShrink: 0 }}
                                    >
                                        {alreadyAdded && <Chip label="Added" size="small" color="success" />}
                                        {!!dataset.size && (
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{ minWidth: 56, textAlign: 'right' }}
                                            >
                                                {prettyBytes(dataset.size)}
                                            </Typography>
                                        )}
                                    </Stack>
                                </ListItemButton>
                            );
                        })}
                    </Box>
                </li>
            ))}
        </List>
    );
}

export default DatatypeSettingsSamplesDialog;
