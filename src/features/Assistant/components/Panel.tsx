import BrainlifePlotly from '@/components/Plotly';
import AgentMarkdown from '@/components/Markdown/AgentMarkdown';
import { Box, Card, CardContent, Collapse, IconButton, Tooltip, Typography } from '@mui/material';
import { ChevronDown, GripHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IPanel, IReasoningMessageContent, TPlotMessageContent } from '../contexts/AssistantContext.types';
import NavigatorPanel from './NavigatorPanel';
import ReasoningPanel from './ReasoningPanel';

function PanelContent({ panel }: { panel: IPanel }) {
    if (panel.type === 'PLOT') {
        const content = panel.content;
        const xAxis = (content.data as TPlotMessageContent['data']).map((item) => item.x);
        const yAxis = (content.data as TPlotMessageContent['data']).map((item) => item.y);

        return (
            <Box sx={{ width: '100%', height: '100%' }}>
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
            </Box>
        );
    }

    if (panel.type === 'VISUALIZATION') {
        return (
            <iframe
                src={panel.content?.url}
                width="100%"
                height="100%"
                title={panel.title || 'Visualization'}
                style={{ border: 'none', display: 'block' }}
                allow="autoplay; accelerometer; gyroscope; magnetometer"
            />
        );
    }

    if (panel.type === 'TEXT') {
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
        const route = panel.content?.route;
        // Guard: MemoryRouter throws on non-string entries, and with no app-level
        // ErrorBoundary a malformed agent call would white-screen the whole SPA.
        if (typeof route !== 'string') return null;
        return <NavigatorPanel route={route} />;
    }

    return null;
}

interface PanelProps {
    panel: IPanel;
    onClose: (id: string) => void;
    focusedPanel?: { id: string; nonce: number } | null;
}

function Panel({ panel, onClose, focusedPanel }: PanelProps) {
    const [height, setHeight] = useState(300);
    // ROUTE fills the panel area edge-to-edge: no margins, grows to the available height
    const fill = panel.type === 'ROUTE';
    const isDragging = useRef(false);
    const startY = useRef(0);
    const startHeight = useRef(0);
    const cardRef = useRef<HTMLDivElement>(null);
    const [glow, setGlow] = useState(false);
    const [collapsed, setCollapsed] = useState(true);

    // On first mount, start collapsed and animate open on the next frame,
    // then scroll the new panel into view once it has finished expanding.
    // Reasoning panels stream in while the user reads elsewhere — don't yank the scroll.
    useEffect(() => {
        const raf = requestAnimationFrame(() => setCollapsed(false));
        if (panel.type === 'REASONING') return () => cancelAnimationFrame(raf);
        const scrollTimer = setTimeout(() => {
            if (cardRef.current) {
                cardRef.current.style.scrollMarginBlockEnd = '1rem';
                cardRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
            }
        }, 300);
        return () => {
            cancelAnimationFrame(raf);
            clearTimeout(scrollTimer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
            sx={{
                ...(fill
                    ? { flex: collapsed ? '0 0 auto' : '1 1 auto', minHeight: collapsed ? 0 : 320, borderRadius: 0 }
                    : { mb: 2, mt: 4, mx: 2, borderRadius: 2, flexShrink: 0 }),
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                outline: glow ? '3px solid' : '3px solid transparent',
                outlineColor: glow ? 'primary.main' : 'transparent',
                boxShadow: glow
                    ? (theme) => `0 0 0 6px ${theme.palette.primary.main}33, 0 4px 16px ${theme.palette.primary.main}33`
                    : undefined,
                transition: 'outline-color 250ms ease, box-shadow 250ms ease',
            }}
        >
            {/* Header */}
            <Box
                onClick={() => setCollapsed((c) => !c)}
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 1.5,
                    py: 0.5,
                    backgroundColor: 'grey.100',
                    borderBottom: collapsed ? 'none' : '1px solid',
                    borderColor: 'grey.200',
                    minHeight: 36,
                    cursor: 'pointer',
                    userSelect: 'none',
                    '&:hover': { backgroundColor: 'grey.200' },
                }}
            >
                <Tooltip title={collapsed ? 'Expand' : 'Collapse'} placement="top">
                    <Box
                        sx={{
                            display: 'inline-flex',
                            color: 'text.secondary',
                            mr: 0.75,
                            transition: 'transform 200ms ease',
                            transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
                        }}
                    >
                        <ChevronDown size={16} strokeWidth={2.25} />
                    </Box>
                </Tooltip>
                <Typography variant="subtitle2" fontWeight="bold" noWrap sx={{ flex: 1, color: 'text.secondary' }}>
                    {panel.title || panel.type}
                </Typography>
                <IconButton
                    size="small"
                    onClick={(e) => {
                        e.stopPropagation();
                        onClose(panel.id);
                    }}
                    sx={{ ml: 0.5, color: 'text.secondary' }}
                >
                    <X size={14} />
                </IconButton>
            </Box>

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
                <CardContent
                    sx={{
                        p: 0,
                        pb: '0px !important',
                        ...(panel.type === 'TEXT' || panel.type === 'REASONING'
                            ? { height: 'auto' }
                            : fill
                              ? { height: '100%' }
                              : { height }),
                        overflow: 'auto',
                        flexShrink: 0,
                    }}
                >
                    <PanelContent panel={panel} />
                </CardContent>

                {/* Resize handle (hidden for content-sized TEXT/REASONING and auto-filling ROUTE panels) */}
                {panel.type !== 'TEXT' && panel.type !== 'REASONING' && !fill && (
                    <Box
                        onMouseDown={handleResizeMouseDown}
                        sx={{
                            height: 8,
                            cursor: 'ns-resize',
                            backgroundColor: 'grey.100',
                            borderTop: '1px solid',
                            borderColor: 'grey.200',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            userSelect: 'none',
                            flexShrink: 0,
                            '&:hover': {
                                backgroundColor: 'primary.light',
                                '& .resize-icon': { opacity: 1 },
                            },
                        }}
                    >
                        <Box
                            className="resize-icon"
                            sx={{ opacity: 0.4, color: 'text.secondary', lineHeight: 0, transition: 'opacity 0.15s' }}
                        >
                            <GripHorizontal size={12} />
                        </Box>
                    </Box>
                )}
            </Collapse>
        </Card>
    );
}

export default Panel;
