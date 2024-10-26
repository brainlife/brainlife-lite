import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { Badge, BadgeProps, Box, Icon, LinkProps, Text, TextProps, Tooltip } from '@chakra-ui/react';
import ExpandableText from '@components/ExpandableText';
import { BookCheck, HelpCircle, Layers3, ShieldCheck } from 'lucide-react';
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

// create a hash from the given string and return a color on the HSL color wheel
export const legacyBrainlifeStringToColor = (stringArg: string) => {
    const hash = stringArg.split('').reduce((a, b) => {
        a = (a << 5) - a + b.charCodeAt(0);
        return a & a;
    }, 0);
    const numhash = Math.abs(hash + 120) % 360;
    return `hsl(${numhash}, 50%, 55%)`;
};

export interface IDatatypeDisplay {
    supportsJupyterNotebook: boolean;
    name: string;
    datatypeTags: (
        | string
        | {
              _id: string;
              desc: string;
              datatype_tag: string;
          }
    )[];
    useShortName?: boolean;
    optional?: boolean;
    noOfLines?: number;
    description?: string;
    size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    textProps?: TextProps;
    descTextProps?: TextProps;
    datatypeTagProps?: BadgeProps;
    descNoOfLines?: number;
    validator?: boolean;
    descShowMoreProps?: LinkProps;
    datatypesPass?: string;
    skipped?: boolean;
    multi?: boolean;
    tags?: string[];
}

function Datatype({
    supportsJupyterNotebook,
    name,
    datatypeTags,
    description = '',
    useShortName = true,
    noOfLines = 1,
    descNoOfLines = 1,
    optional = false,
    size = 'sm',
    textProps = {},
    datatypeTagProps = {},
    descTextProps = {},
    validator = false,
    descShowMoreProps = {},
    datatypesPass = '',
    skipped = false,
    multi = false,
    tags = [],
}: IDatatypeDisplay) {
    const computedColor = useMemo(() => {
        if (!name) return '#000000';
        return legacyBrainlifeStringToColor(name);
    }, [name]);

    const shortname = useMemo(() => {
        return formatDatatypeToShortName(name);
    }, [name]);

    const { fontSize, badgeSize, margin } = useMemo(() => {
        switch (size) {
            case 'xxs':
                return {
                    fontSize: '8px',
                    badgeSize: '6px',
                    margin: '1px,',
                };
            case 'xs':
                return {
                    fontSize: 'xs',
                    badgeSize: '8px',
                    margin: '2px',
                };
            case 'sm':
                return {
                    fontSize: 'sm',
                    badgeSize: '10px',
                    margin: '3px',
                };
            case 'md':
                return {
                    fontsize: 'md',
                    badgeSize: '12px',
                    margin: '4px',
                };
            case 'lg':
                return {
                    fontSize: 'lg',
                    badgeSize: '14px',
                    margin: '5px',
                };
            case 'xl':
                return {
                    fontSize: '2rem',
                    badgeSize: '26px',
                    margin: '6px',
                };
            default:
                return {
                    fontSize: 'sm',
                    badgeSize: 'small',
                };
        }
    }, [size]);

    return (
        <>
            <ExpandableText
                noOfLines={noOfLines}
                textProps={{ whiteSpace: 'break-spaces' }}
                showMoreTextProps={{ fontSize: fontSize }}
                text={
                    <Box wordBreak="break-word" {...textProps}>
                        {skipped && (
                            <Badge
                                variant="subtle"
                                fontSize={badgeSize}
                                display="inline-block"
                                mr="1"
                                p="2px"
                                colorScheme="gray"
                            >
                                IGNORE
                            </Badge>
                        )}
                        <Text
                            color={skipped ? 'gray' : computedColor}
                            display="inline-block"
                            verticalAlign="middle"
                            mr="2px"
                            fontSize={fontSize}
                        >
                            {multi && (
                                <Tooltip label="This datatype takes multiple datasets as an input">
                                    <Icon fontSize={fontSize} _hover={{ cursor: 'pointer' }} marginRight={margin}>
                                        <Layers3 style={{ display: 'inline !important' }} />
                                    </Icon>
                                </Tooltip>
                            )}
                            {optional && (
                                <Tooltip label="This datatype is optional">
                                    <Icon fontSize={fontSize} _hover={{ cursor: 'pointer' }} marginRight={margin}>
                                        <HelpCircle />
                                    </Icon>
                                </Tooltip>
                            )}
                            {validator && (
                                <Tooltip label="This datatype supports validation">
                                    <Icon fontSize={fontSize} _hover={{ cursor: 'pointer' }} marginRight={margin}>
                                        <ShieldCheck />
                                    </Icon>
                                </Tooltip>
                            )}
                            {supportsJupyterNotebook && (
                                <Tooltip label="This datatype supports group analyses">
                                    <Icon fontSize={fontSize} _hover={{ cursor: 'pointer' }} marginRight={margin}>
                                        <BookCheck />
                                    </Icon>
                                </Tooltip>
                            )}
                            {useShortName ? shortname : name}
                        </Text>
                        {datatypeTags.map((tag) => {
                            if (typeof tag === 'string') {
                                return (
                                    <Badge
                                        m={margin}
                                        variant="solid"
                                        fontSize={badgeSize}
                                        colorScheme={skipped ? 'gray' : 'primary'}
                                        key={tag}
                                        px="4px"
                                        whiteSpace="break-spaces"
                                        overflowWrap="anywhere"
                                        {...datatypeTagProps}
                                    >
                                        {tag}
                                    </Badge>
                                );
                            } else {
                                return (
                                    <Badge
                                        m={margin}
                                        variant="solid"
                                        fontSize={badgeSize}
                                        colorScheme={skipped ? 'gray' : 'primary'}
                                        key={tag._id}
                                        px="4px"
                                        whiteSpace="break-spaces"
                                        overflowWrap="anywhere"
                                        {...datatypeTagProps}
                                    >
                                        {tag.datatype_tag}
                                    </Badge>
                                );
                            }
                        })}
                        {datatypesPass && (
                            <Badge
                                variant="subtle"
                                m="1px"
                                fontSize={badgeSize}
                                colorScheme="primary"
                                px="4px"
                                whiteSpace="break-spaces"
                                overflowWrap="anywhere"
                                {...datatypeTagProps}
                            >
                                +All {datatypesPass} tags
                            </Badge>
                        )}
                        {tags.map((tag) => (
                            <Badge
                                m={margin}
                                variant="outline"
                                fontSize={badgeSize}
                                colorScheme="gray"
                                key={tag}
                                px="4px"
                                whiteSpace="break-spaces"
                                overflowWrap="anywhere"
                                {...datatypeTagProps}
                            >
                                {tag}
                            </Badge>
                        ))}
                    </Box>
                }
            />
            {description && (
                <ExpandableText
                    noOfLines={descNoOfLines}
                    showMoreTextProps={descShowMoreProps}
                    text={
                        <Text fontSize={fontSize} color="muted" {...descTextProps}>
                            {description}
                        </Text>
                    }
                />
            )}
        </>
    );
}

export default Datatype;
