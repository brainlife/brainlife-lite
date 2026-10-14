import { usePublicDatasetBreadcrumb } from '@/features/PublicDatasetsAggregate/publicDatasetNavigation';
import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import CopyDatasetsToProjectButton from '@/components/CopyDatasetsToProjectButton';
import InputDebounced from '@/components/InputDebounced';
import { emberQueries } from '@/hooks/emberQueries';
import { useRegisterVirtualDatasets } from '@/hooks/useRegisterVirtualDatasets';
import {
    Box,
    Checkbox,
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
import axios from 'axios';
import { enqueueSnackbar } from 'notistack';
import { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import EMBEROverview from './EMBEROverview';

interface EmberAsset {
    asset_id?: string;
    identifier?: string;
    path: string;
    size?: number;
}

function EMBERDetailPage() {
    const publicDatasetBreadcrumb = usePublicDatasetBreadcrumb();
    const { id: identifier } = useParams<{ id: string }>();
    const { data: rawData, isLoading, isError } = useQuery(emberQueries.detail(identifier!));
    const [assets, setAssets] = useState<EmberAsset[]>([]);
    const [selectedAssets, setSelectedAssets] = useState<Set<string>>(new Set());
    const [loadingAssets, setLoadingAssets] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const registerVirtualDatasets = useRegisterVirtualDatasets();

    const data = rawData && 'results' in rawData ? null : rawData;
    const [selectedTab, setSelectedTab] = useState(0);

    const handleSelectTab = (_event: SyntheticEvent, value: number) => {
        setSelectedTab(value);
    };

    const loadAssets = async () => {
        const version = data?.most_recent_published_version?.version || data?.draft_version?.version;
        if (!identifier || !version || loadingAssets) return;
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

    useEffect(() => {
        if (selectedTab === 1 && data && assets.length === 0) {
            loadAssets();
        }
    }, [selectedTab, data]);

    const filteredAssets = useMemo(() => {
        if (!searchTerm.trim()) return assets;
        const term = searchTerm.toLowerCase();
        return assets.filter(
            (item) =>
                item.path.toLowerCase().includes(term) ||
                (item.asset_id && item.asset_id.toLowerCase().includes(term))
        );
    }, [assets, searchTerm]);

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
        <Box margin={AppRoutesStyles.margin} sx={{ pt: 2, pb: 6 }}>
            <Breadcrumbs
                breadcrumbs={[publicDatasetBreadcrumb, { name: displayName }]}
                accent="datatypes"
            />
            <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', mb: 3 }}>
                <Tabs value={selectedTab} onChange={handleSelectTab}>
                    <Tab sx={{ fontWeight: 600 }} label="1. Overview" />
                    <Tab sx={{ fontWeight: 600 }} label="2. Data" />
                </Tabs>
            </Box>

            {selectedTab === 0 ? (
                <EMBEROverview />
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
                        <InputDebounced
                            size="small"
                            label="Search assets"
                            placeholder="Search by file path or asset ID..."
                            value={searchTerm}
                            onDebouncedChange={(value) => setSearchTerm(value)}
                            sx={{ minWidth: 280, flex: 1 }}
                        />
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
                                        dandiset: identifier,
                                        version,
                                        assetIds: datasetIds,
                                    });
                                    enqueueSnackbar(
                                        `${result.count} EMBER asset${result.count === 1 ? '' : 's'} available in Project Data`,
                                        { variant: 'success' }
                                    );
                                }}
                            >
                                Add {selectedAssets.size} to project
                            </CopyDatasetsToProjectButton>
                        )}
                    </Box>

                    {/* Table / Assets Content */}
                    <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2, maxHeight: 'calc(100vh - 280px)', overflow: 'auto' }}>
                        <Table size="small" stickyHeader>
                            <TableHead>
                                <TableRow sx={{ bgcolor: 'grey.50' }}>
                                    <TableCell width={48}>
                                        {assets.length > 0 && (
                                            <Checkbox
                                                size="small"
                                                checked={assets.every((asset) => selectedAssets.has(asset.asset_id || asset.path))}
                                                onChange={(event) =>
                                                    setSelectedAssets(
                                                        event.target.checked
                                                            ? new Set(assets.map((item) => item.asset_id || item.path))
                                                            : new Set()
                                                    )
                                                }
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Asset Path</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Asset ID</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Size</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {loadingAssets ? (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
                                                Loading EMBER assets...
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : filteredAssets.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4}>
                                            <Typography variant="body2" color="text.secondary" sx={{ py: 6, textAlign: 'center' }}>
                                                {assets.length === 0 ? 'No assets found.' : 'No assets match your search.'}
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredAssets.map((asset) => {
                                        const key = asset.asset_id || asset.path;
                                        const isSelected = selectedAssets.has(key);
                                        return (
                                            <TableRow
                                                key={key}
                                                hover
                                                selected={isSelected}
                                                sx={{ transition: 'background-color 0.15s ease' }}
                                            >
                                                <TableCell>
                                                    <Checkbox
                                                        size="small"
                                                        checked={isSelected}
                                                        onChange={() =>
                                                            setSelectedAssets((current) => {
                                                                const next = new Set(current);
                                                                next.has(key) ? next.delete(key) : next.add(key);
                                                                return next;
                                                            })
                                                        }
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ fontWeight: 500 }}>{asset.path}</TableCell>
                                                <TableCell>{asset.asset_id || '—'}</TableCell>
                                                <TableCell align="right">
                                                    {asset.size ? `${(asset.size / (1024 * 1024)).toFixed(2)} MB` : '—'}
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

export default EMBERDetailPage;
