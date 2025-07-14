import React, { useCallback, useEffect, useRef, useState } from 'react';

const MAX_SIZE = window.innerWidth * (5 / 8);
const DEFAULT_SIZE = window.innerWidth / 3;
const MIN_SIZE = window.innerWidth / 4;

function useSidePanelSize(elementRef: React.RefObject<HTMLDivElement>) {
    const [width, setWidth] = useState(0);
    const [expanded, setExpanded] = useState(false);
    const initialized = useRef(false);

    useEffect(() => {
        if (elementRef.current && !initialized.current) {
            setWidth(0);
            initialized.current = true;
        }
    }, [elementRef]);

    const openSidePanel = useCallback(() => {
        if (expanded === true) return;
        setExpanded(() => {
            setWidth(DEFAULT_SIZE);
            return true;
        });
    }, [expanded]);

    const closeSidePanel = useCallback(() => {
        if (expanded === false) return;
        setExpanded(() => {
            setWidth(0);
            return false;
        });
    }, [expanded]);

    const onStartResizing = (mouseDownEvent: React.MouseEvent<HTMLDivElement>) => {
        if (width === undefined) return;
        if (elementRef.current) elementRef.current.style.transition = 'none';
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
            if (elementRef.current) elementRef.current.style.transition = '300ms ease-in-out';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    return {
        onStartResizing,
        closeSidePanel,
        openSidePanel,
        expanded,
        width,
    };
}

export default useSidePanelSize;
