import React, { useCallback, useEffect, useRef, useState } from 'react';

const MAX_SIZE = window.innerWidth / 2;
const MIN_SIZE = 400;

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

    const onToggleExpand = useCallback(() => {
        setExpanded((isExpanded) => {
            if (isExpanded) {
                setWidth(0);
                return false;
            } else {
                setWidth(MIN_SIZE);
                return true;
            }
        });
    }, []);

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
        onToggleExpand,
        expanded,
        width,
    };
}

export default useSidePanelSize;
