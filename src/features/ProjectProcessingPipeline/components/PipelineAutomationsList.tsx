import {
    Box,
    Chip,
    IconButton,
    InputAdornment,
    List,
    ListItemButton,
    ListItemText,
    TextField,
    Tooltip,
    Typography,
} from '@mui/material';
import { appQueries } from '@/hooks/appQueries';
import { useQueries } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { canvasNodeIdForRule, PipelineGraph } from '../pipelineGraph';
import usePipelineSelection from '../hooks/usePipelineSelection';

const EXPANDED_WIDTH = 300;
const COLLAPSED_WIDTH = 40;
const LIST_COLLAPSE_STORAGE_KEY = 'pipeline-automations-list-collapsed';

function PipelineAutomationsList({ graph }: { graph: PipelineGraph }) {
    const { selectedRule, selectRule } = usePipelineSelection();
    const [search, setSearch] = useState('');
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem(LIST_COLLAPSE_STORAGE_KEY) === 'true';
        } catch {
            return false;
        }
    });

    const appIds = useMemo(() => [...new Set(graph.nodes.map((node) => node.appId))], [graph.nodes]);
    const appQueriesResults = useQueries({
        queries: appIds.map((appId) => ({
            ...appQueries.detail(appId),
            enabled: !!appId,
        })),
    });

    const appNameById = useMemo(() => {
        const map = new Map<string, string>();
        appQueriesResults.forEach((result, index) => {
            const appId = appIds[index];
            if (result.data?.name) map.set(appId, result.data.name);
        });
        return map;
    }, [appIds, appQueriesResults]);

    const filteredGroups = useMemo(() => {
        const query = search.trim().toLowerCase();
        return graph.groups
            .map((group) => {
                const nodes = group.ruleIds
                    .map((ruleId) => graph.nodes.find((node) => node.ruleId === ruleId))
                    .filter((node): node is NonNullable<typeof node> => {
                        if (!node) return false;
                        if (!query) return true;
                        const appName = appNameById.get(node.appId) || '';
                        return appName.toLowerCase().includes(query) || node.ruleId.toLowerCase().includes(query);
                    });
                return { ...group, nodes };
            })
            .filter((group) => group.nodes.length > 0);
    }, [appNameById, graph.groups, graph.nodes, search]);

    const handleToggleCollapsed = () => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(LIST_COLLAPSE_STORAGE_KEY, String(next));
            } catch {
                // ignore
            }
            return next;
        });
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
                <Tooltip title="Show automations list">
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
                    minHeight: '49px', // add 1px for border so its inline with the left flowchart
                    boxSizing: 'border-box',
                }}
            >
                <Typography variant="body1" sx={{ px: 1 }}>
                    Automations
                </Typography>
                <Tooltip title="Hide automations list">
                    <IconButton size="small" onClick={handleToggleCollapsed}>
                        <ChevronRight size={18} />
                    </IconButton>
                </Tooltip>
            </Box>

            <Box sx={{ p: 1 }}>
                <TextField
                    size="small"
                    fullWidth
                    placeholder="Search automations"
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
                {filteredGroups.map((group) => (
                    <Box key={group.id} sx={{ mb: 1 }}>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ px: 2, py: 0.5, display: 'block', fontWeight: 600 }}
                        >
                            {group.name}
                        </Typography>
                        {group.nodes.map((node) => {
                            const selected = selectedRule?.ruleId === node.ruleId;
                            const appName = appNameById.get(node.appId) || 'Loading…';
                            return (
                                <ListItemButton
                                    key={node.ruleId}
                                    selected={selected}
                                    onClick={() => {
                                        selectRule({
                                            nodeId: canvasNodeIdForRule(graph, node),
                                            ruleId: node.ruleId,
                                        });
                                    }}
                                    sx={{ py: 0.75 }}
                                >
                                    <ListItemText
                                        primary={appName}
                                        slotProps={{
                                            primary: {
                                                variant: 'body2',
                                                noWrap: true,
                                            },
                                        }}
                                    />
                                    <Chip
                                        size="small"
                                        label={node.active ? 'On' : 'Off'}
                                        color={node.active ? 'success' : 'default'}
                                        sx={{ ml: 1, height: 20, fontSize: '0.65rem' }}
                                    />
                                </ListItemButton>
                            );
                        })}
                    </Box>
                ))}
                {filteredGroups.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ px: 2, py: 2 }}>
                        No automations found
                    </Typography>
                )}
            </List>
        </Box>
    );
}

export default PipelineAutomationsList;
