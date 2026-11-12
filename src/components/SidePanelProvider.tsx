import { Box, Icon } from '@mui/material';
import { GripVertical } from 'lucide-react';
import { createContext, PropsWithChildren, useCallback, useEffect, useRef, useState } from 'react';

const MAX_SIZE = window.innerWidth * (5 / 8);
const MIN_SIZE = window.innerWidth / 3;

interface SidePanelValues {
    width: number;
}
export const SidePanelValuesContext = createContext<SidePanelValues | undefined>({
    width: 0,
});

export const SidePanelProvider = ({ children, open, size }: PropsWithChildren<{ open: boolean; size: number }>) => {
    const [width, setWidth] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    const expandSidePanel = useCallback((percentage?: number) => {
        setExpanded(() => {
            const width = MAX_SIZE * (percentage ?? 0.5);
            if (width < MIN_SIZE) setWidth(MIN_SIZE);
            else if (width > MAX_SIZE) setWidth(MAX_SIZE);
            else setWidth(width);

            return true;
        });
    }, []);

    const closeSidePanel = useCallback(() => {
        if (expanded === false) return;
        setExpanded(() => {
            setWidth(0);
            return false;
        });
    }, [expanded]);

    const onStartResizing = (mouseDownEvent: React.MouseEvent<HTMLDivElement>) => {
        if (width === undefined) return;
        if (panelRef.current) panelRef.current.style.transition = 'none';
        const startX = mouseDownEvent.clientX;
        mouseDownEvent.preventDefault();

        const onMouseMove = (mouseMoveEvent: MouseEvent) => {
            // left is 0, right is window.innerWidth
            const newWidth = width + startX - mouseMoveEvent.clientX;
            if (newWidth < MIN_SIZE) return;
            if (newWidth > MAX_SIZE) return;
            setWidth(newWidth);
        };

        const onMouseUp = () => {
            if (panelRef.current) panelRef.current.style.transition = '300ms ease-in-out';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    useEffect(() => {
        if (open) {
            expandSidePanel(size >= 1 ? 1 : size <= 0 ? 0 : size);
        } else {
            closeSidePanel();
        }
    }, [closeSidePanel, expandSidePanel, open, size]);

    return (
        <SidePanelValuesContext.Provider value={{ width }}>
            <Box
                ref={panelRef}
                style={{ transition: '300ms ease-in-out' }}
                sx={{
                    height: '100%',
                    width: `${width}px`,
                    display: 'flex',
                    overflow: 'hidden',
                }}
            >
                <Box
                    sx={{
                        ':hover': {
                            cursor: 'col-resize',
                            bgcolor: 'surfaceMutedHover',
                            transition: '100ms ease-in-out',
                        },
                        transition: '100ms ease-in-out',
                        height: '100%',
                        width: '12px',
                        bgcolor: 'surfaceMuted',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                    onMouseDown={onStartResizing}
                >
                    <Icon sx={{ position: 'relative', left: '-6px', color: 'text.secondary' }}>
                        <GripVertical />
                    </Icon>
                </Box>
                {children}
            </Box>
        </SidePanelValuesContext.Provider>
    );
};
