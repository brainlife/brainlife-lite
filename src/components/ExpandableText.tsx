import { Box, Link, Typography, TypographyOwnProps } from '@mui/material';
import { PropsWithChildren, useEffect, useRef, useState } from 'react';

/**
 * For future reference, this is very finnicky. It will not necessarily sense that the show more button is
 * needed. To force it to reevaluate, you need to trigger a rerender which may hurt performance.
 */

function ExpandableText({
    noOfLines = 1,
    children,
    ...props
}: PropsWithChildren<{ noOfLines?: number } & TypographyOwnProps>) {
    const textRef = useRef<HTMLDivElement>(null);
    const hasRun = useRef(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [shouldShowExpandButton, setShouldShowExpandButton] = useState(false);

    // useEffect(() => {
    //     // ugh...i need the setTimeout because without it, the useEffect will run before everything is rendered correctly.
    //     // useLayoutEffect does not have any impact
    //     if (shouldShowExpandButton) return;
    //     setTimeout(() => {
    //         const calculateShouldShowExpandButton = textRef.current
    //             ? textRef.current.scrollHeight > textRef.current.clientHeight
    //             : false;
    //         setShouldShowExpandButton(calculateShouldShowExpandButton);
    //     }, 0);

    //     /**
    //      * this will not track textRef.current changes, but we are guaranteed that
    //      * the useEffect hook will fire when textRef.current is not null
    //      */
    // });

    useEffect(() => {
        if (hasRun.current) return;
        const shouldShowExpandButton = textRef.current
            ? textRef.current.scrollHeight > textRef.current.clientHeight
            : false;
        setTimeout(() => {
            setShouldShowExpandButton(shouldShowExpandButton);
            hasRun.current = true;
        }, 0);
    }, []);

    // console.log({
    //     shouldShowExpandButton,
    //     scrollHeight: textRef.current?.scrollHeight,
    //     clientHeight: textRef.current?.clientHeight,
    // });

    return (
        <Box display="flex">
            <Typography
                ref={textRef}
                {...props}
                sx={{
                    ...props.sx,
                    ...(isExpanded
                        ? {
                              WebkitLineClamp: 'unset',
                              WebkitBoxOrient: 'unset',
                              display: 'unset',
                              overflow: 'unset',
                          }
                        : {
                              WebkitLineClamp: `${noOfLines}`,
                              WebkitBoxOrient: 'vertical',
                              display: '-webkit-box',
                              overflow: 'hidden',
                          }),
                }}
            >
                {children}
                {shouldShowExpandButton && isExpanded && (
                    <Link
                        underline="hover"
                        whiteSpace="nowrap"
                        variant="caption"
                        color="blue"
                        sx={{ ...props.sx, ':hover': { cursor: 'pointer' }, ml: 1 }}
                        onClick={() => setIsExpanded((prev) => !prev)}
                    >
                        show less
                    </Link>
                )}
            </Typography>
            {shouldShowExpandButton && !isExpanded ? (
                <Link
                    underline="hover"
                    whiteSpace="nowrap"
                    variant="caption"
                    color="blue"
                    sx={{ ...props.sx, ':hover': { cursor: 'pointer' } }}
                    onClick={() => setIsExpanded((prev) => !prev)}
                >
                    show more
                </Link>
            ) : (
                <></>
            )}
        </Box>
    );
}

export default ExpandableText;
