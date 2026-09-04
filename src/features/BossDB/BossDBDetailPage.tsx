import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { bossDBQueries } from '@/hooks/bossDBQueries';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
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
import { useState, SyntheticEvent } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import { resolveBossDBCollectionName } from './BossDB.helpers';
import { enqueueSnackbar } from 'notistack';
import BossDBOverview from './BossDBOverview';

interface BossDBChannel {
    name: string;
    type?: string;
    datatype?: string;
}

function BossDBDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(bossDBQueries.detail(id!));
    const [explorerOpen, setExplorerOpen] = useState(false);
    const [experiments, setExperiments] = useState<string[]>([]);
    const [experiment, setExperiment] = useState('');
    const [channels, setChannels] = useState<BossDBChannel[]>([]);
    const [selectedChannels, setSelectedChannels] = useState<Set<string>>(new Set());
    const [loadingAssets, setLoadingAssets] = useState(false);
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    const data = Array.isArray(rawData) ? rawData[0] : rawData;
    const [selectedTab, setSelectedTab] = useState(0);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        setSelectedTab(value);
    };

    const openExplorer = async () => {
        if (!data) return;
        setExplorerOpen(true);
        setLoadingAssets(true);
        setExperiment('');
        setChannels([]);
        setSelectedChannels(new Set());
        try {
            const collection = resolveBossDBCollectionName(data);
            const response = await axios.get<{ experiments: string[] }>(
                `https://api.bossdb.io/v1/collection/${encodeURIComponent(collection)}/experiment/`
            );
            setExperiments(response.data.experiments || []);
        } catch {
            enqueueSnackbar('Unable to load BossDB experiments', { variant: 'error' });
        } finally {
            setLoadingAssets(false);
        }
    };

    const loadChannels = async (name: string) => {
        if (!data || !name) return;
        setExperiment(name);
        setSelectedChannels(new Set());
        setLoadingAssets(true);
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
            setLoadingAssets(false);
        }
    };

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
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'BossDB', path: '/public-datasets/bossdb' },
                    { name: data.name || `Collection ${data.id}` },
                ]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ color: 'primary.main' }} label="1. Overview" />
                    <Tab sx={{ color: 'primary.main' }} label="2. Data / S3 Browser" />
                </Tabs>
                <Button variant="contained" color="primary" size="small" onClick={openExplorer}>
                    Explore Dataset
                </Button>
            </Box>
            {selectedTab === 0 ? (
                <BossDBOverview collection={data} />
            ) : (
                <Box sx={{ pt: 4, pb: 6 }}>
                    <Alert severity="info">
                        File exploration for BossDB collection {data.name} ({data.id}) is accessible via the BossDB S3 Browser.
                    </Alert>
                </Box>
            )}

            <Dialog open={explorerOpen} onClose={() => setExplorerOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Explore Assets</DialogTitle>
                <DialogContent dividers>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <FormControl size="small" sx={{ width: 300 }}>
                                <InputLabel id="experiment-select-label">Choose an experiment</InputLabel>
                                <Select
                                    labelId="experiment-select-label"
                                    value={experiment}
                                    label="Choose an experiment"
                                    onChange={(event) => loadChannels(event.target.value)}
                                >
                                    {experiments.map((name) => (
                                        <MenuItem key={name} value={name}>
                                            {name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <Typography variant="body2" color="text.secondary">
                                {selectedChannels.size} selected
                            </Typography>
                        </Box>
                        {experiment && channels.length > 0 && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Checkbox
                                    checked={channels.every((channel) => selectedChannels.has(channel.name))}
                                    onChange={(event) =>
                                        setSelectedChannels(
                                            event.target.checked
                                                ? new Set(channels.map((item) => item.name))
                                                : new Set()
                                        )
                                    }
                                />
                                <Typography variant="body2">Select all channels</Typography>
                            </Box>
                        )}
                        {loadingAssets ? (
                            <Skeleton variant="rectangular" height={320} />
                        ) : (
                            <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 430 }}>
                                <Table size="small" stickyHeader>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell width={44} />
                                            <TableCell>Channel</TableCell>
                                            <TableCell>Type</TableCell>
                                            <TableCell>Datatype</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {channels.map((channel) => (
                                            <TableRow key={channel.name}>
                                                <TableCell>
                                                    <Checkbox
                                                        checked={selectedChannels.has(channel.name)}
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
                                                <TableCell>{channel.name}</TableCell>
                                                <TableCell>{channel.type || '—'}</TableCell>
                                                <TableCell>{channel.datatype || '—'}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setExplorerOpen(false)}>Close</Button>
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
                                setExplorerOpen(false);
                            }}
                        >
                            Add {selectedChannels.size} to project
                        </CopyDatasetsToProjectButton>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default BossDBDetailPage;
