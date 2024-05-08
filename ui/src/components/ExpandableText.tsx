import { Box, Link, TextProps } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';

/**
 * For future reference, this is very finnicky. It will not necessarily sense that the show more button is
 * needed. To force it to reevaluate, you need to trigger a rerender which may hurt performance.
 */

function ExpandableText({
    text,
    noOfLines,
    textProps = {},
}: {
    text: string | React.ReactNode;
    noOfLines: number;
    textProps?: TextProps;
}) {
    const textRef = useRef<HTMLDivElement>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [shouldShowExpandButton, setShouldShowExpandButton] = useState(false);

    useEffect(() => {
        // ugh...i need the setTimeout because without it, the useEffect will run before everything is rendered correctly.
        // useLayoutEffect does not have any impact
        if (shouldShowExpandButton) return;
        setTimeout(() => {
            const calculateShouldShowExpandButton = textRef.current
                ? textRef.current.scrollHeight > textRef.current.clientHeight
                : false;

            setShouldShowExpandButton(calculateShouldShowExpandButton);
        }, 0);

        /**
         * this will not track textRef.current changes, but we are guaranteed that
         * the useEffect hook will fire when textRef.current is not null
         */
    });

    return (
        <Box lineHeight="12px">
            <Box lineHeight="normal" {...textProps} ref={textRef} noOfLines={isExpanded ? undefined : noOfLines}>
                {text}
            </Box>
            {shouldShowExpandButton && (
                <Link
                    color="#0c6cc8"
                    fontSize="xs"
                    colorScheme="secondary"
                    onClick={() => setIsExpanded((prev) => !prev)}
                >
                    {isExpanded ? 'show less' : 'show more'}
                </Link>
            )}
        </Box>
    );
}

export default ExpandableText;
