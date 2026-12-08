import { Link, Typography, TypographyOwnProps } from '@mui/material';
import { MouseEvent, PropsWithChildren, useLayoutEffect, useRef, useState } from 'react';

const toggleLinkSx = {
    cursor: 'pointer',
    p: 0,
    border: 0,
    bgcolor: 'transparent',
    font: 'inherit',
    lineHeight: 'inherit',
    verticalAlign: 'baseline',
    whiteSpace: 'nowrap',
};

function ExpandableText({
    noOfLines = 1,
    children,
    sx,
    ...typographyProps
}: PropsWithChildren<{ noOfLines?: number } & TypographyOwnProps>) {
    const textRef = useRef<HTMLElement>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [isOverflowing, setIsOverflowing] = useState(false);

    useLayoutEffect(() => {
        const element = textRef.current;
        if (!element) return;

        const measure = () => {
            if (element.clientWidth === 0 || element.clientHeight === 0) return;

            const style = getComputedStyle(element);
            const parsedLineHeight = Number.parseFloat(style.lineHeight);
            const fontSize = Number.parseFloat(style.fontSize);
            const lineHeight = Number.isFinite(parsedLineHeight)
                ? parsedLineHeight
                : Number.isFinite(fontSize)
                  ? fontSize * 1.2
                  : 0;
            if (lineHeight <= 0) return;

            const overflows = element.scrollHeight > lineHeight * noOfLines + 1;
            setIsOverflowing((current) => (current === overflows ? current : overflows));
        };

        measure();

        const observer = new ResizeObserver(measure);
        observer.observe(element);

        let cancelled = false;
        void document.fonts?.ready.then(() => {
            if (!cancelled) measure();
        });

        return () => {
            cancelled = true;
            observer.disconnect();
        };
    }, [children, noOfLines]);

    const toggleExpanded = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
        setIsExpanded((expanded) => !expanded);
    };

    const isClamped = !isExpanded;

    return (
        <Typography
            ref={textRef}
            {...typographyProps}
            sx={{
                display: 'block',
                minWidth: 0,
                color: 'inherit',
                ...sx,
                ...(isClamped && {
                    maxHeight: `calc(${noOfLines} * 1lh)`,
                    overflow: 'hidden',
                    // Zero-width float pushes "show more" onto the last visible line.
                    ...(isOverflowing &&
                        noOfLines > 1 && {
                            '&::before': {
                                content: '""',
                                float: 'right',
                                width: 0,
                                height: `calc(${noOfLines - 1} * 1lh)`,
                            },
                        }),
                }),
            }}
        >
            {isOverflowing && !isExpanded && (
                <Link
                    component="button"
                    type="button"
                    color="primary"
                    underline="hover"
                    aria-expanded={false}
                    onClick={toggleExpanded}
                    sx={{
                        ...toggleLinkSx,
                        float: 'right',
                        clear: noOfLines > 1 ? 'right' : 'none',
                        ml: 0.5,
                    }}
                >
                    … show more
                </Link>
            )}
            {children}
            {isOverflowing && isExpanded && (
                <>
                    {' '}
                    <Link
                        component="button"
                        type="button"
                        color="primary"
                        underline="hover"
                        aria-expanded
                        onClick={toggleExpanded}
                        sx={toggleLinkSx}
                    >
                        show less
                    </Link>
                </>
            )}
        </Typography>
    );
}

export default ExpandableText;
