import BrainlifePlotly from '@/ui/Plotly';
import AgentMarkdown from '@/domains/assistantChat/AgentMarkdown';
import { Box, Card, Collapse, Divider, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { GripHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IPanel, IReasoningMessageContent, TPlotMessageContent } from '@/domains/assistant/Assistant.model';
import ExpandChevron from '@/domains/assistantChat/ExpandChevron';
import NavigatorPanel from '@/app/NavigatorPanel';
import { safeIframeUrl } from '@/domains/assistant/Panel.helpers';
import ReasoningPanel from './ReasoningPanel';

export function PanelContent({ panel }: { panel: IPanel }) {
    if (panel.type === 'PLOT') {
        const content = panel.content as Partial<TPlotMessageContent> | undefined;
        // Guard: panel content is agent-supplied, and a throw here would white-screen the whole SPA
        if (!Array.isArray(content?.data)) return null;
        const xAxis = content.data.map((item) => item?.x);
        const yAxis = content.data.map((item) => item?.y);

        return (
            <BrainlifePlotly
                fillHeight
                plotlyData={[
                    {
                        x: xAxis,
                        y: yAxis,
                        ...(content.type === 'BAR' ? { type: 'bar' } : {}),
                    },
                ]}
                plotlyLayout={{
                    ...(content.title ? { title: content.title } : {}),
                    ...(content.xLabel ? { xaxis: { title: content.xLabel } } : {}),
                    ...(content.yLabel ? { yaxis: { title: content.yLabel } } : {}),
                }}
            />
        );
    }

    if (panel.type === 'VISUALIZATION') {
        const url = safeIframeUrl((panel.content as { url?: unknown } | undefined)?.url);
        if (!url) return null;
        return (
            <Box
                component="iframe"
                src={url}
                title={panel.title || 'Visualization'}
                allow="accelerometer; gyroscope; magnetometer"
                sx={{ display: 'block', width: '100%', height: '100%', border: 0 }}
            />
        );
    }

    if (panel.type === 'TEXT') {
        if (typeof panel.content !== 'string') return null;
        return (
            <Box sx={{ p: 2 }}>
                <AgentMarkdown markdown={panel.content as string} />
            </Box>
        );
    }

    if (panel.type === 'REASONING') {
        return <ReasoningPanel content={panel.content as IReasoningMessageContent} />;
    }

    if (panel.type === 'ROUTE') {
        const route = (panel.content as { route?: unknown } | undefined)?.route;
        // Guard: MemoryRouter throws on non-string entries, and with no app-level
        // ErrorBoundary a malformed agent call would white-screen the whole SPA.
        if (typeof route !== 'string') return null;
        return <NavigatorPanel route={route} />;
    }

    return null;
}

const GLOW_SHADOW =
    '0 0 0 6px rgba(var(--mui-palette-primary-mainChannel) / 0.2), 0 4px 16px rgba(var(--mui-palette-primary-mainChannel) / 0.2)';

interface PanelProps {
    panel: IPanel;
    onClose: (id: string) => void;
    focusedPanel?: { id: string; nonce: number } | null;
}

function Panel({ panel, onClose, focusedPanel }: PanelProps) {
    const [height, setHeight] = useState(300);
    // ROUTE fills the panel area edge-to-edge: no margins, grows to the available height
    const fill = panel.type === 'ROUTE';
    const contentSized = panel.type === 'TEXT' || panel.type === 'REASONING';
    const isDragging = useRef(false);
    const startY = useRef(0);
    const startHeight = useRef(0);
    const cardRef = useRef<HTMLDivElement>(null);
    const [glow, setGlow] = useState(false);
    const [collapsed, setCollapsed] = useState(true);

    let contentHeight: string | number = height;
    if (contentSized) contentHeight = 'auto';
    else if (fill) contentHeight = '100%';

    // On first mount, start collapsed and animate open on the next frame,
    // then scroll the new panel into view once it has finished expanding.
    // Reasoning panels stream in while the user reads elsewhere — don't yank the scroll.
    useEffect(() => {
        const raf = requestAnimationFrame(() => setCollapsed(false));
        if (panel.type === 'REASONING') return () => cancelAnimationFrame(raf);
        const scrollTimer = setTimeout(() => {
            cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 300);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(scrollTimer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only effect: it must run once, and panel.type must not restart the expand animation or scroll timer
    }, []);

    useEffect(() => {
        if (!focusedPanel || focusedPanel.id !== panel.id) {
            setGlow(false);
            return;
        }
        setCollapsed(false);
        const raf = requestAnimationFrame(() => {
            cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        setGlow(true);
        const t = setTimeout(() => setGlow(false), 1600);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(t);
        };
    }, [focusedPanel, panel.id]);

    const handleResizeMouseDown = useCallback(
        (e: React.MouseEvent) => {
            isDragging.current = true;
            startY.current = e.clientY;
            startHeight.current = height;
            e.preventDefault();
        },
        [height]
    );

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging.current) return;
            const delta = e.clientY - startY.current;
            setHeight(Math.max(120, Math.min(900, startHeight.current + delta)));
        };

        const handleMouseUp = () => {
            isDragging.current = false;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    return (
        <Card
            ref={cardRef}
            elevation={2}
            square={fill}
            sx={{
                ...(fill
                    ? { flex: collapsed ? '0 0 auto' : '1 1 auto', minHeight: collapsed ? 0 : 320 }
                    : { mb: 2, mt: 4, mx: 2, flexShrink: 0 }),
                display: 'flex',
                flexDirection: 'column',
                scrollMarginBlockEnd: '1rem',
                outline: '3px solid',
                outlineColor: glow ? 'primary.main' : 'transparent',
                boxShadow: glow ? GLOW_SHADOW : undefined,
                transition: 'outline-color 250ms ease, box-shadow 250ms ease',
            }}
        >
            {/* Header */}
            <Stack
                direction="row"
                spacing={0.75}
                useFlexGap
                alignItems="center"
                onClick={() => setCollapsed((c) => !c)}
                sx={{
                    px: 1.5,
                    py: 0.5,
                    minHeight: 36,
                    bgcolor: 'surfaceMuted',
                    cursor: 'pointer',
                    userSelect: 'none',
                    '&:hover': { bgcolor: 'surfaceMutedHover' },
                }}
            >
                <Tooltip title={collapsed ? 'Expand' : 'Collapse'} placement="top">
                    <Box component="span" sx={{ display: 'inline-flex' }}>
                        <ExpandChevron expanded={!collapsed} size={16} />
                    </Box>
                </Tooltip>
                <Typography variant="subtitle2" fontWeight="bold" color="text.secondary" noWrap sx={{ flex: 1 }}>
                    {panel.title || panel.type}
                </Typography>
                <IconButton
                    size="small"
                    aria-label="Close panel"
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose(panel.id);
                    }}
                >
                    <X size={14} />
                </IconButton>
            </Stack>
            {!collapsed && <Divider />}

            <Collapse
                in={!collapsed}
                timeout={220}
                unmountOnExit={false}
                sx={
                    fill
                        ? {
                              // the flexed height is definite, so the 100% chain below reaches the content
                              flex: collapsed ? '0 0 auto' : 1,
                              minHeight: 0,
                              '& .MuiCollapse-wrapper, & .MuiCollapse-wrapperInner': { height: '100%' },
                          }
                        : undefined
                }
            >
                {/* Content */}
                <Box sx={{ height: contentHeight, overflow: 'auto', flexShrink: 0 }}>
                    <PanelContent panel={panel} />
                </Box>

                {/* Resize handle (hidden for content-sized TEXT/REASONING and auto-filling ROUTE panels) */}
                {!contentSized && !fill && (
                    <>
                        <Divider />
                        <Stack
                            alignItems="center"
                            justifyContent="center"
                            onMouseDown={handleResizeMouseDown}
                            sx={{
                                height: 8,
                                cursor: 'ns-resize',
                                color: 'text.secondary',
                                bgcolor: 'surfaceMuted',
                                userSelect: 'none',
                                flexShrink: 0,
                                '&:hover': { bgcolor: 'primary.light' },
                            }}
                        >
                            <GripHorizontal size={12} />
                        </Stack>
                    </>
                )}
            </Collapse>
        </Card>
    );
}

export default Panel;
