import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import InputDebounced from '@/components/InputDebounced';
import PaginationBar from '@/components/PaginationBar';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import {
    Box,
    Checkbox,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TablePagination,
    TableRow,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import { useEffect, useMemo, useState } from 'react';
import { filterChannels, paginateItems, resolveBossDBCollectionName } from './BossDB.helpers';
import { useBossDBNavigation } from './contexts/BossDBNavigationContext';
import { BOSSDB_PAGE_SIZE_OPTIONS } from './contexts/BossDBNavigationContext.defs';

function BossDBData() {
    const { identifier, dataTableFilters, updateDataTableFilter } = useBossDBNavigation();
    const { data: collection } = useQuery(bossDBQueries.detail(identifier));
    const collectionName = collection ? resolveBossDBCollectionName(collection) : '';
    const registerVirtualDatasets = useRegisterVirtualDatasets();
    const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());

    const {
        data: experiments = [],
        isLoading: loadingExperiments,
        isError: isExperimentsError,
    } = useQuery(bossDBQueries.experiments(collectionName));

    const experiment = dataTableFilters.experiment || experiments[0] || '';

    useEffect(() => {
        if (!dataTableFilters.experiment && experiments[0]) {
            updateDataTableFilter({ experiment: experiments[0], pageIndex: dataTableFilters.pageIndex }, { replace: true });
        }
    }, [dataTableFilters.experiment, dataTableFilters.pageIndex, experiments, updateDataTableFilter]);

    const {
        data: channels = [],
        isLoading: loadingChannels,
        isError: isChannelsError,
        isFetching: isFetchingChannels,
    } = useQuery(bossDBQueries.channels(collectionName, experiment));

    useEffect(() => {
        setSelectedChannels(new Set());
    }, [experiment]);

    const filteredChannels = useMemo(
        () => filterChannels(channels, dataTableFilters.searchTerm),
        [channels, dataTableFilters.searchTerm]
    );

    const pageIndex = dataTableFilters.pageIndex;
    const pageSize = dataTableFilters.pageSize;
    const channelCount = filteredChannels.length;
    const pageCount = channelCount === 0 ? 0 : Math.ceil(channelCount / pageSize);
    const safePageIndex = pageCount === 0 ? 0 : Math.min(pageIndex, pageCount - 1);
    const paginatedChannels = paginateItems(filteredChannels, safePageIndex, pageSize);
    const hasFilters = Boolean(dataTableFilters.searchTerm);
    const isLoading = loadingExperiments || (Boolean(experiment) && loadingChannels);

    useEffect(() => {
        if (pageCount > 0 && pageIndex > pageCount - 1) {
            updateDataTableFilter({ pageIndex: pageCount - 1 }, { replace: true });
        }
    }, [pageCount, pageIndex, updateDataTableFilter]);

    if (isExperimentsError || isChannelsError) {
        return (
            <Box sx={{ py: 4 }}>
                <Typography color="error" variant="body2">
                    There was an error loading BossDB experiments or channels.
                </Typography>
            </Box>
        );
    }

    return (
        <Box sx={{ pt: 2, pb: 4 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'flex-end' }}>
                <FormControl size="small" sx={{ minWidth: 220 }}>
                    <InputLabel>Experiment</InputLabel>
                    <Select
                        label="Experiment"
                        value={experiment}
                        onChange={(event) => updateDataTableFilter({ experiment: event.target.value })}
                        disabled={loadingExperiments}
                    >
                        {experiments.map((name) => (
                            <MenuItem key={name} value={name}>
                                {name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                <InputDebounced
                    size="small"
                    label="Search"
                    placeholder="Search by name, type, or datatype..."
                    value={dataTableFilters.searchTerm}
                    onDebouncedChange={(value) => updateDataTableFilter({ searchTerm: value }, { replace: true })}
                    debounceMs={300}
                    sx={{ flex: 1, minWidth: 220 }}
                />
            </Box>

            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    bgcolor: 'background.paper',
                    py: 0.5,
                }}
            >
                <PaginationBar
                    pageIndex={safePageIndex}
                    pageCount={pageCount}
                    pageSize={pageSize}
                    pageSizeOptions={BOSSDB_PAGE_SIZE_OPTIONS}
                    disabled={isFetchingChannels}
                    onPageChange={(index) => updateDataTableFilter({ pageIndex: index }, { replace: true })}
                    onPageSizeChange={(size) => updateDataTableFilter({ pageSize: size, pageIndex: 0 })}
                />
                {collection && experiment && selectedChannels.size > 0 && (
                    <CopyDatasetsToProjectButton
                        datasetIds={[...selectedChannels]}
                        contained
                        disabled={registerVirtualDatasets.isPending || isFetchingChannels}
                        pending={registerVirtualDatasets.isPending}
                        onCopyToProject={async ({ projectToCopyTo, datasetIds }) => {
                            const result = await registerVirtualDatasets.mutateAsync({
                                provider: 'bossdb',
                                project: projectToCopyTo,
                                collection: resolveBossDBCollectionName(collection),
                                experiment,
                                channelIds: datasetIds,
                            });
                            enqueueSnackbar(
                                `${result.count} BossDB channel${result.count === 1 ? '' : 's'} available in Project Data`,
                                { variant: 'success' }
                            );
                        }}
                    >
                        Add {selectedChannels.size} to project
                    </CopyDatasetsToProjectButton>
                )}
            </Box>

            <Box>
                <TableContainer
                    className="sleek-scrollbar"
                    sx={{
                        opacity: isFetchingChannels && !isLoading ? 0.6 : 1,
                        transition: 'opacity 0.15s ease',
                    }}
                >
                    <Table size="small" stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell width={48}>
                                    {paginatedChannels.length > 0 && (
                                        <Checkbox
                                            size="small"
                                            checked={paginatedChannels.every((channel) =>
                                                selectedChannels.has(channel.name)
                                            )}
                                            onChange={(event) =>
                                                setSelectedChannels((current) => {
                                                    const next = new Set(current);
                                                    paginatedChannels.forEach((channel) => {
                                                        if (event.target.checked) next.add(channel.name);
                                                        else next.delete(channel.name);
                                                    });
                                                    return next;
                                                })
                                            }
                                        />
                                    )}
                                </TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Channel Name</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Datatype</TableCell>
                            </TableRow>
                        </TableHead>
                        {isLoading ? (
                            <TableBody>
                                <TableRow>
                                    <TableCell colSpan={4}>
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ py: 4, textAlign: 'center' }}
                                        >
                                            Loading channels…
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        ) : (
                            <TableBody>
                                {paginatedChannels.map((channel) => {
                                    const isSelected = selectedChannels.has(channel.name);
                                    return (
                                        <TableRow
                                            key={channel.name}
                                            hover
                                            selected={isSelected}
                                            sx={{ transition: 'background-color 0.15s ease' }}
                                        >
                                            <TableCell>
                                                <Checkbox
                                                    size="small"
                                                    checked={isSelected}
                                                    onChange={() =>
                                                        setSelectedChannels((current) => {
                                                            const next = new Set(current);
                                                            next.has(channel.name)
                                                                ? next.delete(channel.name)
                                                                : next.add(channel.name);
                                                            return next;
                                                        })
                                                    }
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontWeight: 500 }}>{channel.name}</TableCell>
                                            <TableCell>{channel.type || '—'}</TableCell>
                                            <TableCell>
                                                {channel.datatype ? (
                                                    <Chip
                                                        size="small"
                                                        variant="outlined"
                                                        label={channel.datatype}
                                                        color="primary"
                                                        sx={{ height: 22, fontSize: '0.75rem' }}
                                                    />
                                                ) : (
                                                    '—'
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        )}
                    </Table>
                    {!isLoading && channelCount === 0 && (
                        <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                {hasFilters
                                    ? 'No channels match these filters.'
                                    : experiment
                                      ? 'No channels found in this experiment.'
                                      : 'Select an experiment to view channels.'}
                            </Typography>
                        </Box>
                    )}
                </TableContainer>
            </Box>
            <Box>
                <TablePagination
                    component="div"
                    count={channelCount}
                    page={safePageIndex}
                    onPageChange={(_event, nextPage) => updateDataTableFilter({ pageIndex: nextPage }, { replace: true })}
                    rowsPerPage={pageSize}
                    onRowsPerPageChange={(event) =>
                        updateDataTableFilter({ pageSize: Number(event.target.value), pageIndex: 0 })
                    }
                    rowsPerPageOptions={[...BOSSDB_PAGE_SIZE_OPTIONS]}
                    disabled={isFetchingChannels}
                    slotProps={{
                        select: { disabled: isFetchingChannels },
                    }}
                    sx={{
                        overflow: 'visible',
                        '& .MuiTablePagination-toolbar': { minHeight: 0, pl: 0, pr: 1 },
                        '& .MuiTablePagination-spacer': { display: 'none' },
                    }}
                />
            </Box>
        </Box>
    );
}

export default BossDBData;
