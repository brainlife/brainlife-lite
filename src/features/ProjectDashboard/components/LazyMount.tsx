import { Box, type SxProps, type Theme } from '@mui/material';
import { type ReactNode, useEffect, useRef, useState } from 'react';

/** Renders `children` once the slot scrolls near the viewport; immediately when IntersectionObserver is missing. */
export default function LazyMount({ children, sx }: { children: ReactNode; sx?: SxProps<Theme> }) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(typeof IntersectionObserver === 'undefined');

    useEffect(() => {
        if (visible || !ref.current) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((e) => e.isIntersecting)) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '200px' }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    }, [visible]);

    return (
        <Box
            ref={ref}
            sx={[{ minWidth: 0, minHeight: visible ? undefined : 320, display: 'flex' }, ...[sx ?? []].flat()]}
        >
            {visible ? children : null}
        </Box>
    );
}
