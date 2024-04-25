import { BookCheck } from 'lucide-react';
import ExpandableText from './ExpandableText';
import { Badge, Box, Text } from '@chakra-ui/react';
import { useMemo } from 'react';

/**
 * Most common hashcode implementations multiply by 31 for mathematical reasons as it is odd, prime, and provides an acceptable distribution with minimal collisions:
 * https://stackoverflow.com/questions/299304/why-does-javas-hashcode-in-string-use-31-as-a-multiplier
 */
export const stringToColor = (stringArg: string) => {
    if (!stringArg) return 'black';
    // first step: create binary hashcode from string
    let hash = 0;
    for (let i = 0; i < stringArg.length; i++) {
        const charCode = stringArg.charCodeAt(i);
        const multiplier = (hash << 5) - hash; // Mathematically, 31 * i === (i << 5) - i
        hash = charCode + multiplier;
    }
    // second step: create hexadecimal string
    // a hexadecimal string describes the RGB value with the first two digits corresponding to R, second two to G, and final two to B.
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xff; // mask the ith 8th binary digits which correspond to a number between 0 and 255
        const hexColor = `00${value.toString(16)}`; // need the '00' to pad in case we don't have enough hexadecimal digits
        color = `${color}${hexColor.substring(hexColor.length - 2)}`;
    }
    return color;
};

function Datatype({
    supportsJupyterNotebook,
    name,
    datatypeTags,
    description = '',
}: {
    supportsJupyterNotebook: boolean;
    name: string;
    datatypeTags: string[];
    description?: string;
}) {
    const computedColor = useMemo(() => {
        return stringToColor(name);
    }, [name]);

    return (
        <>
            <ExpandableText
                noOfLines={1}
                textProps={{ whiteSpace: 'break-spaces' }}
                text={
                    <Box>
                        <Text color={computedColor} display="inline" mr="2px">
                            {supportsJupyterNotebook && (
                                <BookCheck style={{ display: 'inline', marginRight: '2px' }} size={12} />
                            )}
                            {name}
                        </Text>
                        {datatypeTags.map((tag) => (
                            <Badge key={tag} m="2px" variant="outline" color="gray">
                                {tag}
                            </Badge>
                        ))}
                    </Box>
                }
            />
            {description && (
                <Text fontSize="sm" color="muted">
                    {description}
                </Text>
            )}
        </>
    );
}

export default Datatype;
