import { usePublicDatasetBreadcrumb } from '@/features/PublicDatasetsAggregate/publicDatasetNavigation';
import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import InputDebounced from '@/components/InputDebounced';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import {
    Box,
    Checkbox,
    Chip,
    FormControl,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Skeleton,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { enqueueSnackbar } from 'notistack';
import { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { resolveBossDBCollectionName } from './BossDB.helpers';
import BossDBOverview from './BossDBOverview';

interface BossDBChannel {
    name: string;
    type?: string;
    datatype?: string;
}

function BossDBDetailPage() {
    const publicDatasetBreadcrumb = usePublicDatasetBreadcrumb();
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(bossDBQueries.detail(id!));
    const [experiments, setExperiments] = useState<string[]>([]);
    const [experiment, setExperiment] = useState('');
    const [channels, setChannels] = useState<BossDBChannel[]>([]);
    const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
    const [loadingExperiments, setLoadingExperiments] = useState(false);
    const [loadingChannels, setLoadingChannels] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    const data = Array.isArray(rawData) ? rawData[0] : rawData;
    const [selectedTab, setSelectedTab] = useState(0);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        setSelectedTab(value);
    };

    const loadExperiments = async () => {
        if (!data || experiments.length > 0) return;
        setLoadingExperiments(true);
        try {
            const collection = resolveBossDBCollectionName(data);
            const response = await axios.get<{ experiments: string[] }>(
                `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/`
            );
            const loaded = response.data.experiments || [];
            setExperiments(loaded);
            if (loaded.length > 0) {
                loadChannels(loaded[0]);
            }
        } catch {
            enqueueSnackbar('Unable to load BossDB experiments', { variant: 'error' });
        } finally {
            setLoadingExperiments(false);
        }
    };

    const loadChannels = async (name: string) => {
        if (!data || !name) return;
        setExperiment(name);
        setSelectedChannels(new Set());
        setLoadingChannels(true);
        try {
            const collection = resolveBossDBCollectionName(data);
            const base = `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/${encodeURIComponent(name)}`;
            const response = await axios.get<{ channels: string[] }>(`${base}/channel/`);
            const details = await Promise.all(
                (response.data.channels || []).map((channel) =>
                    axios
                        .get<BossDBChannel>(`${base}/channel/${encodeURIComponent(channel)}/`)
                        .then((item) => item.data)
                )
            );
            setChannels(details);
        } catch {
            enqueueSnackbar('Unable to load BossDB channels', { variant: 'error' });
        } finally {
            setLoadingChannels(false);
        }
    };

    useEffect(() => {
        if (selectedTab === 1 && data) {
            loadExperiments();
        }
    }, [selectedTab, data]);

    const filteredChannels = useMemo(() => {
        if (!searchTerm.trim()) return channels;
        const term = searchTerm.toLowerCase();
        return channels.filter(
            (item) =>
                item.name.toLowerCase().includes(term) ||
                (item.type && item.type.toLowerCase().includes(term)) ||
                (item.datatype && item.datatype.toLowerCase().includes(term))
        );
    }, [channels, searchTerm]);

    if (isError || !id) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Typography color="error" variant="body2">
                    There was an error loading this collection. Please go back and try again.
                </Typography>
            </Box>
        );
    }

    if (isLoading || !data) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Skeleton height={24} width={240} sx={{ mb: 2 }} />
                <Skeleton height={36} width={180} sx={{ mb: 3 }} />
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 1 }} />
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Breadcrumbs
                breadcrumbs={[
                    publicDatasetBreadcrumb,
                    { name: data.name || `Collection ${data.id}` },
                ]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', mb: 3 }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ fontWeight: 600 }} label="1. Overview" />
                    <Tab sx={{ fontWeight: 600 }} label="2. Data" />
                </Tabs>
            </Box>

            {selectedTab === 0 ? (
                <BossDBOverview collection={data} />
            ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                    {/* Toolbar */}
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 2,
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            bgcolor: 'background.paper',
                            p: 2,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                        }}
                    >
                        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
                            <FormControl size="small" sx={{ minWidth: 260 }}>
                                <InputLabel id="experiment-select-label">Choose an experiment</InputLabel>
                                <Select
                                    labelId="experiment-select-label"
                                    value={experiment}
                                    label="Choose an experiment"
                                    onChange={(event) => loadChannels(event.target.value)}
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
                                label="Search channels"
                                placeholder="Search by name, type, or datatype..."
                                value={searchTerm}
                                onDebouncedChange={(value) => setSearchTerm(value)}
                                sx={{ minWidth: 240, flex: 1 }}
                            />
                        </Box>
                        {data && experiment && selectedChannels.size > 0 && (
                            <CopyDatasetsToProjectButton
                                datasetIds={[...selectedChannels]}
                                contained
                                disabled={registerVirtualDatasets.isPending}
                                pending={registerVirtualDatasets.isPending}
                                onCopyToProject={async ({ projectToCopyTo, datasetIds }) => {
                                    const result = await registerVirtualDatasets.mutateAsync({
                                        provider: 'bossdb',
                                        project: projectToCopyTo,
                                        collection: resolveBossDBCollectionName(data),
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

                    {/* Table / Channels Content */}
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, maxHeight: 'calc(100vh - 280px)', overflow: 'auto' }}>
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'grey.50' }}>
                                    <TableCell width={48}>
                                        {channels.length > 0 && (
                                            <Checkbox
                                                size="small"
                                                checked={channels.every((channel) => selectedChannels.has(channel.name))}
                                                onChange={(event) =>
                                                    setSelectedChannels(
                                                        event.target.checked
                                                            ? new Set(channels.map((item) => item.name))
                                                            : new Set()
                                                    )
                                                }
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Channel Name</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Type</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Datatype</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loadingExperiments || loadingChannels ? (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                                                Loading channels...
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredChannels.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
                                                {experiment ? 'No channels found.' : 'Select an experiment to view channels.'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredChannels.map((channel) => {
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
                                                        <Chip size="small" variant="outlined" label={channel.datatype} color="primary" sx={{ height: 22, fontSize: '0.75rem' }} />
                                                    ) : (
                                                        '—'
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            )}
        </Box>
    );
}

export default BossDBDetailPage;
