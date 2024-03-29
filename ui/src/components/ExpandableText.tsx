import { Box, Button, Link, Text } from '@chakra-ui/react';
import { useEffect, useRef, useState } from 'react';

function ExpandableText({ text, noOfLines }: { text: string; noOfLines: number }) {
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
            <Text ref={textRef} noOfLines={isExpanded ? undefined : noOfLines}>
                {text}
            </Text>
            {shouldShowExpandButton && (
                <Link
                    color="#0065ff"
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
