import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { emberQueries } from '@/hooks/emberQueries';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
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
import { enqueueSnackbar } from 'notistack';
import EMBEROverview from './EMBEROverview';

interface EmberAsset {
    asset_id?: string;
    identifier?: string;
    path: string;
    size?: number;
}

function EMBERDetailPage() {
    const { id: identifier } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(emberQueries.detail(identifier!));
    const [explorerOpen, setExplorerOpen] = useState(false);
    const [assets, setAssets] = useState<EmberAsset[]>([]);
    const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
    const [loadingAssets, setLoadingAssets] = useState(false);
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    const data = rawData && 'results' in rawData ? null : rawData;
    const [selectedTab, setSelectedTab] = useState(0);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        setSelectedTab(value);
    };

    const loadAssets = async () => {
        const version = data?.most_recent_published_version?.version || data?.draft_version?.version;
        if (!identifier || !version) return;
        setExplorerOpen(true);
        setLoadingAssets(true);
        setSelectedAssets(new Set());
        try {
            const loaded: EmberAsset[] = [];
            let next: string | null =
                `https://api-dandi.emberarchive.org/api/dandisets/${encodeURIComponent(identifier)}/versions/${encodeURIComponent(version)}/assets/?page_size=1000`;
            while (next) {
                const response: { data: { results: EmberAsset[]; next: string | null } } = await axios.get(next);
                loaded.push(...response.data.results);
                next = response.data.next;
            }
            setAssets(loaded);
        } catch {
            enqueueSnackbar('Unable to load EMBER assets', { variant: 'error' });
        } finally {
            setLoadingAssets(false);
        }
    };

    if (isError || !identifier) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
                <Typography color="error" variant="body2">
                    There was an error loading this EMBER dataset. Please go back and try again.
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

    const displayName = data.most_recent_published_version?.name || data.draft_version?.name || identifier;

    return (
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2 }}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'EMBER', path: '/public-datasets/ember' },
                    { name: displayName },
                ]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid #ccc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ color: 'primary.main' }} label="1. Overview" />
                    <Tab sx={{ color: 'primary.main' }} label="2. Data / S3 Browser" />
                </Tabs>
                <Button variant="contained" color="primary" size="small" onClick={loadAssets}>
                    Explore Dataset
                </Button>
            </Box>
            {selectedTab === 0 ? (
                <EMBEROverview dataset={data} />
            ) : (
                <Box sx={{ pt: 4, pb: 6 }}>
                    <Alert severity="info">
                        File exploration for EMBER dataset {displayName} ({identifier}) is accessible via the EMBER S3 Browser.
                    </Alert>
                </Box>
            )}

            <Dialog open={explorerOpen} onClose={() => setExplorerOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Explore Assets ({selectedAssets.size} selected)</DialogTitle>
                <DialogContent dividers>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {assets.length > 0 && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Checkbox
                                    checked={assets.every((asset) => selectedAssets.has(asset.asset_id || asset.path))}
                                    onChange={(event) =>
                                        setSelectedAssets(
                                            event.target.checked
                                                ? new Set(assets.map((item) => item.asset_id || item.path))
                                                : new Set()
                                        )
                                    }
                                />
                                <Typography variant="body2">Select all assets</Typography>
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
                                            <TableCell>Asset Path</TableCell>
                                            <TableCell>Asset ID</TableCell>
                                            <TableCell align="right">Size</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {assets.map((asset) => {
                                            const key = asset.asset_id || asset.path;
                                            return (
                                                <TableRow key={key}>
                                                    <TableCell>
                                                        <Checkbox
                                                            checked={selectedAssets.has(key)}
                                                            onChange={() =>
                                                                setSelectedAssets((current) => {
                                                                    const next = new Set(current);
                                                                    next.has(key) ? next.delete(key) : next.add(key);
                                                                    return next;
                                                                })
                                                            }
                                                        />
                                                    </TableCell>
                                                    <TableCell>{asset.path}</TableCell>
                                                    <TableCell>{asset.asset_id || '—'}</TableCell>
                                                    <TableCell align="right">
                                                        {asset.size ? `${(asset.size / (1024 * 1024)).toFixed(2)} MB` : '—'}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        )}
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setExplorerOpen(false)}>Close</Button>
                    {identifier && selectedAssets.size > 0 && (
                        <CopyDatasetsToProjectButton
                            datasetIds={[...selectedAssets]}
                            contained
                            disabled={registerVirtualDatasets.isPending}
                            pending={registerVirtualDatasets.isPending}
                            onCopyToProject={async ({ projectToCopyTo, datasetIds }) => {
                                const version =
                                    data?.most_recent_published_version?.version ||
                                    data?.draft_version?.version ||
                                    'draft';
                                const result = await registerVirtualDatasets.mutateAsync({
                                    provider: 'ember',
                                    project: projectToCopyTo,
                                    dandisetId: identifier,
                                    version,
                                    assetIds: datasetIds,
                                });
                                enqueueSnackbar(
                                    `${result.count} EMBER asset${result.count === 1 ? '' : 's'} available in Project Data`,
                                    { variant: 'success' }
                                );
                                setExplorerOpen(false);
                            }}
                        >
                            Add {selectedAssets.size} to project
                        </CopyDatasetsToProjectButton>
                    )}
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default EMBERDetailPage;
