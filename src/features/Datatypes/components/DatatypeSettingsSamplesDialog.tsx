import InputDebounced from '@/components/InputDebounced';
import SelectUserProject from '@/components/SelectUserProject';
import DatatypeSettingsSamplesDialogList from '@/features/Datatypes/components/DatatypeSettingsSamplesDialogList';
import useDatasetPagination from '@/features/ProjectData/hooks/useDatasetPagination';
import { IProject } from '@/models/Project.model';
import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import {
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    InputAdornment,
    Stack,
    TablePagination,
    Typography,
} from '@mui/material';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';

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
        pageIndex,
        pageSize,
        setPage,
        setPageSize,
        isLoading: datasetsLoading,
        isFetching: datasetsFetching,
        isError: datasetsError,
    } = useDatasetPagination(project?._id, {
        filters: { datatype: datatypeId, search },
        enabled: open,
    });

    const datatypeShortName = formatDatatypeToShortName(datatypeName);
    const existing = new Set(existingIds);
    const totalDatasets = project?.stats?.datasets?.count ?? 0;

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
                Add {datatypeShortName} Datasets{project ? ` from ${project.name}` : ''}
            </DialogTitle>
            <DialogContent sx={{ pb: 0 }}>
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
                            <DatatypeSettingsSamplesDialogList
                                datatypeName={datatypeName}
                                datasets={datasets}
                                existing={existing}
                                selectedIds={selectedIds}
                                onToggle={toggleDataset}
                            />
                        )}
                    </Box>

                    {project && !datasetsLoading && !datasetsError && (
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                            <TablePagination
                                component="div"
                                count={count}
                                page={pageIndex}
                                onPageChange={(_event, nextPage) => setPage(nextPage)}
                                rowsPerPage={pageSize}
                                onRowsPerPageChange={(event) => setPageSize(Number(event.target.value))}
                                rowsPerPageOptions={[10, 20, 50, 100, 500]}
                                disabled={datasetsFetching}
                                slotProps={{
                                    select: { disabled: datasetsFetching },
                                }}
                                sx={{
                                    overflow: 'visible',
                                    '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0 },
                                    '& .MuiTablePagination-spacer': { display: 'none' },
                                }}
                            />
                            <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: 'nowrap' }}>
                                {count.toLocaleString()} / {totalDatasets.toLocaleString()} dataset
                                {totalDatasets === 1 ? '' : 's'}
                            </Typography>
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

export default DatatypeSettingsSamplesDialog;
