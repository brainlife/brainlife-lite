import { Box, Button, Link, Text, TextProps } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';

function ExpandableText({
    text,
    noOfLines,
    textProps = {},
}: {
    text: string;
    noOfLines: number;
    textProps?: TextProps;
}) {
    const textRef = useRef<HTMLParagraphElement>(null);
    const [isExpanded, setIsExpanded] = useState(false);
    const [shouldShowExpandButton, setShouldShowExpandButton] = useState(false);

    useEffect(() => {
        const shouldShowExpandButton = textRef.current
            ? textRef.current.scrollHeight > textRef.current.clientHeight
            : false;

        setShouldShowExpandButton(shouldShowExpandButton);

        /**
         * this will not track textRef.current changes, but we are guaranteed that
         * the useEffect hook will fire when textRef.current is not null
         */
    }, [textRef.current]);

    return (
        <Box>
            <Text {...textProps} ref={textRef} noOfLines={isExpanded ? undefined : noOfLines}>
                {text}
            </Text>
            {shouldShowExpandButton && (
                <Link
                    color="#0c6cc8"
                    mt="1"
                    size="sm"
                    colorScheme="secondary"
                    onClick={() => setIsExpanded((prev) => !prev)}
                >
                    {isExpanded ? 'Show less' : 'Show more'}
                </Link>
            )}
        </Box>
    );
}

export default ExpandableText;
