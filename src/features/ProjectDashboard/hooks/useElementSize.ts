import { useCallback, useEffect, useState } from 'react';

export interface ElementSize {
    width: number;
    height: number;
}

const EMPTY: ElementSize = { width: 0, height: 0 };

/**
 * Content size of an element, kept current with a ResizeObserver. Returns a callback ref and the size
 * (0 × 0 until measured, and always where ResizeObserver is missing, as in jsdom).
 */
export default function useElementSize<T extends HTMLElement>(): [(node: T | null) => void, ElementSize] {
    const [node, setNode] = useState<T | null>(null);
    const [size, setSize] = useState<ElementSize>(EMPTY);

    useEffect(() => {
        if (!node || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver((entries) => {
            const rect = entries[0]?.contentRect;
            const width = Math.round(rect?.width ?? 0);
            const height = Math.round(rect?.height ?? 0);
            setSize((current) => (current.width === width && current.height === height ? current : { width, height }));
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, [node]);

    return [useCallback((next: T | null) => setNode(next), []), size];
}
