import { Box, Icon } from '@mui/material';
import { GripVertical } from 'lucide-react';
import { createContext, ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';

const MAX_SIZE = window.innerWidth * (5 / 8);
const MIN_SIZE = window.innerWidth / 3;

interface SidePanelValues {
    width: number;
}

interface SidePanelActions {
    expanded: boolean;
    open: (percentage?: number) => void;
    close: () => void;
}

export const SidePanelValuesContext = createContext<SidePanelValues | undefined>({
    width: 0,
});

export const SidePanelActionsContext = createContext<SidePanelActions | undefined>({
    expanded: false,
    open: () => {},
    close: () => {},
});

export const SidePanelProvider = ({ children }: { children: ReactNode }) => {
    const [width, setWidth] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const initialized = useRef(false);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (panelRef.current && !initialized.current) {
            setWidth(0);
            initialized.current = true;
        }
    }, []);

    const open = useCallback((percentage?: number) => {
        setExpanded(() => {
            const width = MAX_SIZE * (percentage ?? 0.5);
            if (width < MIN_SIZE) setWidth(MIN_SIZE);
            else if (width > MAX_SIZE) setWidth(MAX_SIZE);
            else setWidth(width);

            return true;
        });
    }, []);

    const close = useCallback(() => {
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

    const actions = useMemo(() => ({ expanded, open, close }), [expanded, open, close]);

    return (
        <SidePanelValuesContext.Provider value={{ width }}>
            <SidePanelActionsContext.Provider value={actions}>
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
                            ':hover': { cursor: 'col-resize', bgcolor: '#d4d4d4ff', transition: '100ms ease-in-out' },
                            transition: '100ms ease-in-out',
                            height: '100%',
                            width: '12px',
                            bgcolor: '#f1f1f1',
                            display: 'flex',
                            alignItems: 'center',
                        }}
                        onMouseDown={onStartResizing}
                    >
                        <Icon sx={{ position: 'relative', left: '-6px' }}>
                            <GripVertical color="grey" />
                        </Icon>
                    </Box>
                    {children}
                </Box>
            </SidePanelActionsContext.Provider>
        </SidePanelValuesContext.Provider>
    );
};
