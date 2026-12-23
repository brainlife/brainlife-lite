import { useAuth } from '@/app/AuthContext';
import InputDebounced from '@/ui/InputDebounced';
import SelectUserProject from '@/domains/project/SelectUserProject';
import DatatypeSettingsSamplesDialogList from '@/features/Datatypes/Settings/DatatypeSettingsSamplesDialogList';
import useDatasetPagination from '@/domains/dataset/useDatasetPagination';
import { IProject } from '@/domains/project/Project.model';
import { formatDatatypeToShortName } from '@/domains/datatype/datatypeDisplay';
import BaseModal from '@/ui/Layout/BaseModal';
import { Box, Button, CircularProgress, InputAdornment, Stack, TablePagination, Typography } from '@mui/material';
import { Search } from 'lucide-react';
import { ComponentProps, useEffect, useState } from 'react';
import { sleekScrollbarSx } from '@/ui/sx.helpers';

function SamplesDialogMessage({ message, color = 'text.secondary' }: { message: string; color?: string }) {
    return (
        <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
            <Typography variant="body2" color={color} textAlign="center">
                {message}
            </Typography>
        </Box>
    );
}

function SamplesDialogResults({
    hasProject,
    isLoading,
    isError,
    search,
    ...listProps
}: ComponentProps<typeof DatatypeSettingsSamplesDialogList> & {
    hasProject: boolean;
    isLoading: boolean;
    isError: boolean;
    search: string;
}) {
    if (!hasProject) return <SamplesDialogMessage message="Choose a project to browse its datasets." />;
    if (isLoading) {
        return (
            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress size={24} />
            </Box>
        );
    }
    if (isError) return <SamplesDialogMessage message="Datasets for this project could not be loaded." color="error" />;
    if (listProps.datasets.length === 0) {
        return (
            <SamplesDialogMessage
                message={
                    search
                        ? `No datasets match "${search}".`
                        : `This project has no ${formatDatatypeToShortName(listProps.datatypeName)} datasets.`
                }
            />
        );
    }
    return <DatatypeSettingsSamplesDialogList {...listProps} />;
}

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
    const { auth } = useAuth();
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

    return (
        <BaseModal
            open={open}
            onClose={onClose}
            maxWidth="md"
            title={`Add ${datatypeShortName} Datasets${project ? ` from ${project.name}` : ''}`}
            body={
                <Stack spacing={2}>
                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <SelectUserProject
                                userId={auth.payload.sub?.toString()}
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
                            ...sleekScrollbarSx,
                            height: 420,
                            overflow: 'auto',
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                            opacity: datasetsFetching && !datasetsLoading ? 0.6 : 1,
                            transition: 'opacity 0.15s ease',
                        }}
                    >
                        <SamplesDialogResults
                            hasProject={!!project}
                            isLoading={datasetsLoading}
                            isError={datasetsError}
                            search={search}
                            datatypeName={datatypeName}
                            datasets={datasets}
                            existing={existing}
                            selectedIds={selectedIds}
                            onToggle={toggleDataset}
                        />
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
            }
            actions={
                <>
                    <Typography variant="body2" color="text.secondary" sx={{ mr: 'auto' }}>
                        {selectedIds.length > 0 && `${selectedIds.length} selected`}
                    </Typography>
                    <Button onClick={onClose}>Cancel</Button>
                    <Button variant="contained" disabled={selectedIds.length === 0} onClick={() => onAdd(selectedIds)}>
                        Add selected
                    </Button>
                </>
            }
        />
    );
}

export default DatatypeSettingsSamplesDialog;
