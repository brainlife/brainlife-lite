import {
    ProcessEditorInventoryAppItem,
    ProcessEditorInventoryDataItem,
} from '@/features/ProjectProcessEditor/components/ProcessEditorInventoryItem';
import { focusSelectedNode } from '@/features/ProjectProcessEditor/hooks/useProcessEditorGraph.canvas';
import { useProjectProcessingNavigation } from '@/features/ProjectProcessing/contexts/ProjectProcessingNavigationContext';
import type {
    ProcessGraph,
    ProcessGraphAppNode,
    ProcessGraphDataNode,
} from '@/features/ProjectProcessEditor/processEditor.types';
import { appQueries } from '@/domains/app/appQueries';
import { IApp } from '@/domains/app/App.model';
import { Box, Divider, IconButton, InputAdornment, List, TextField, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useReactFlow } from 'reactflow';

const EXPANDED_WIDTH = 300;
const COLLAPSED_WIDTH = 40;
const LIST_COLLAPSE_STORAGE_KEY = 'process-editor-inventory-collapsed';

function ProcessEditorInventory({ graph }: { graph: ProcessGraph }) {
    const { instanceId } = useParams<{ instanceId: string }>();
    const { getNode, setCenter } = useReactFlow();
    const { processEditorNodeId, goToProcessEditor } = useProjectProcessingNavigation();
    const [search, setSearch] = useState('');
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem(LIST_COLLAPSE_STORAGE_KEY) === 'true';
        } catch {
            return false;
        }
    });

    const appNodes = useMemo(
        () => graph.nodes.filter((node): node is ProcessGraphAppNode => node.kind === 'app'),
        [graph.nodes]
    );
    const dataNodes = useMemo(
        () => graph.nodes.filter((node): node is ProcessGraphDataNode => node.kind === 'data'),
        [graph.nodes]
    );

    const appIds = useMemo(() => [...new Set(appNodes.map((node) => node.appId).filter(Boolean))], [appNodes]);
    const { data: appsData } = useQuery(appQueries.byIds.ids(appIds, false));
    const appIdApp = useMemo(() => {
        const map = new Map<string, IApp>();
        for (const app of appsData?.apps ?? []) {
            if (app._id) map.set(app._id, app);
        }
        return map;
    }, [appsData?.apps]);

    const query = search.trim().toLowerCase();
    const filteredAppNodes = useMemo(() => {
        if (!query) return appNodes;
        return appNodes.filter((node) => {
            const appName = appIdApp.get(node.appId)?.name || '';
            return (
                appName.toLowerCase().includes(query) ||
                (node.service || '').toLowerCase().includes(query) ||
                node.taskId.toLowerCase().includes(query)
            );
        });
    }, [appIdApp, appNodes, query]);
    const filteredDataNodes = useMemo(() => {
        if (!query) return dataNodes;
        return dataNodes.filter((node) => {
            const name = node.datatype?.name || '';
            const subjectSession = `${node.subject ?? ''} ${node.session ?? ''}`;
            return (
                name.toLowerCase().includes(query) ||
                subjectSession.toLowerCase().includes(query) ||
                node.role.toLowerCase().includes(query) ||
                (node.datasetId || '').toLowerCase().includes(query)
            );
        });
    }, [dataNodes, query]);

    const handleToggleCollapsed = () => {
        setCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem(LIST_COLLAPSE_STORAGE_KEY, String(next));
            return next;
        });
    };

    const handleSelect = (node: { id: string }) => {
        if (!instanceId) return;
        goToProcessEditor(instanceId, node);
        window.setTimeout(() => {
            focusSelectedNode(node.id, getNode, setCenter);
        }, 150);
    };

    if (collapsed) {
        return (
            <Box
                sx={{
                    width: COLLAPSED_WIDTH,
                    flexShrink: 0,
                    borderLeft: '1px solid',
                    borderColor: 'divider',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    backgroundColor: 'background.paper',
                    pt: 1,
                }}
            >
                <Tooltip title="Show process inventory">
                    <IconButton size="small" onClick={handleToggleCollapsed}>
                        <ChevronLeft size={18} />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: EXPANDED_WIDTH,
                flexShrink: 0,
                borderLeft: '1px solid',
                borderColor: 'divider',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: 'background.paper',
            }}
        >
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    px: 1,
                    py: 1,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    minHeight: '49px',
                    boxSizing: 'border-box',
                }}
            >
                <Typography variant="body1" sx={{ px: 1 }}>
                    Process
                </Typography>
                <Tooltip title="Hide process sidebar">
                    <IconButton size="small" onClick={handleToggleCollapsed}>
                        <ChevronRight size={18} />
                    </IconButton>
                </Tooltip>
            </Box>

            <Box sx={{ p: 1 }}>
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Search apps and data"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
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
            </Box>

            <List dense sx={{ overflow: 'auto', flex: 1, minHeight: 0, py: 0 }}>
                <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1, display: 'block' }}>
                    Apps
                </Typography>
                {filteredAppNodes.map((node) => (
                    <ProcessEditorInventoryAppItem
                        key={node.id}
                        node={node}
                        app={appIdApp.get(node.appId)}
                        selected={processEditorNodeId === node.id}
                        onFocus={() => handleSelect(node)}
                    />
                ))}
                {filteredAppNodes.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1 }}>
                        No apps
                    </Typography>
                )}

                <Divider sx={{ my: 1 }} />

                <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 1, display: 'block' }}>
                    Data
                </Typography>
                {filteredDataNodes.map((node, index) => (
                    <Fragment key={node.id}>
                        {index > 0 ? <Divider component="li" /> : null}
                        <ProcessEditorInventoryDataItem
                            node={node}
                            selected={processEditorNodeId === node.id}
                            onFocus={() => handleSelect(node)}
                        />
                    </Fragment>
                ))}
                {filteredDataNodes.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 1 }}>
                        No data
                    </Typography>
                )}
            </List>
        </Box>
    );
}

export default ProcessEditorInventory;
