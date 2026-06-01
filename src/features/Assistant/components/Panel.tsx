import BrainlifePlotly from '@/components/Plotly';
import AgentMarkdown from '@/components/Markdown/AgentMarkdown';
import { Box, Card, CardContent, IconButton, Typography } from '@mui/material';
import { X, GripHorizontal } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { IPanel, TPlotMessageContent } from '../contexts/AssistantContext.types';

function PanelContent({ panel }: { panel: IPanel }) {
    if (panel.type === 'PLOT') {
        const content = panel.content;
        const xAxis = (content.data as TPlotMessageContent['data']).map((item) => item.x);
        const yAxis = (content.data as TPlotMessageContent['data']).map((item) => item.y);

        return (
            <BrainlifePlotly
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
        return (
            <iframe
                src={panel.content?.url}
                width="100%"
                height="100%"
                title={panel.title || 'Visualization'}
                style={{ border: 'none', display: 'block' }}
                allow="accelerometer; gyroscope; magnetometer"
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

    return null;
}

interface PanelProps {
    panel: IPanel;
    onClose: (id: string) => void;
}

function Panel({ panel, onClose }: PanelProps) {
    const [height, setHeight] = useState(300);
    const isDragging = useRef(false);
    const startY = useRef(0);
    const startHeight = useRef(0);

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
            elevation={2}
            sx={{
                mb: 2,
                overflow: 'hidden',
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                flexShrink: 0,
            }}
        >
            {/* Header */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    px: 1.5,
                    py: 0.5,
                    backgroundColor: 'grey.100',
                    borderBottom: '1px solid',
                    borderColor: 'grey.200',
                    minHeight: 36,
                }}
            >
                <Typography variant="subtitle2" fontWeight="bold" noWrap sx={{ flex: 1, color: 'text.secondary' }}>
                    {panel.title || panel.type}
                </Typography>
                <IconButton size="small" onClick={() => onClose(panel.id)} sx={{ ml: 0.5 }}>
                    <X size={14} />
                </IconButton>
            </Box>

            {/* Content */}
            <CardContent
                sx={{
                    p: 0,
                    pb: '0px !important',
                    height,
                    overflow: 'auto',
                    flexShrink: 0,
                }}
            >
                <PanelContent panel={panel} />
            </CardContent>

            {/* Resize handle */}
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
        </Card>
    );
}

export default Panel;
