import { useCallback, useEffect, useRef, useState } from 'react';

const MIN_PCT = 20;
const MAX_PCT = 80;

/** Drag state for a two-pane split. `firstPanePct` is the width of the first pane inside `containerRef`. */
function useResizableSplit(initialPct: number) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [firstPanePct, setFirstPanePct] = useState(initialPct);
    const isDragging = useRef(false);
    const dragStartX = useRef(0);
    const dragStartPct = useRef(initialPct);

    // a new starting width (the page switching into or out of the app view) resets the split
    const [prevInitialPct, setPrevInitialPct] = useState(initialPct);
    if (initialPct !== prevInitialPct) {
        setPrevInitialPct(initialPct);
        setFirstPanePct(initialPct);
    }

    const handleDividerMouseDown = useCallback(
        (e: React.MouseEvent) => {
            isDragging.current = true;
            dragStartX.current = e.clientX;
            dragStartPct.current = firstPanePct;
            e.preventDefault();
        },
        [firstPanePct]
    );

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging.current || !containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const newPct = ((e.clientX - rect.left) / rect.width) * 100;
            setFirstPanePct(Math.max(MIN_PCT, Math.min(MAX_PCT, newPct)));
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

    return { containerRef, firstPanePct, isDragging, handleDividerMouseDown };
}

export default useResizableSplit;
