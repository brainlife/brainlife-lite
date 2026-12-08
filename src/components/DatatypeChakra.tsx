import { formatDatatypeToShortName } from '@/utils/Datatype.helpers';
import { CloseIcon } from '@chakra-ui/icons';
import { Badge, BadgeProps, Box, Icon, LinkProps, Text, TextProps, Tooltip } from '@chakra-ui/react';
import ExpandableTextChakra from '@/components/ExpandableTextChakra';
import { BookCheck, HelpCircle, Layers3, ShieldCheck } from 'lucide-react';
import { useMemo } from 'react';
import { legacyBrainlifeStringToColor } from './DatatypeChakra.helpers';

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
    size?: 'xxs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl';
    textProps?: TextProps;
    datatypeTagProps?: BadgeProps;
    validator?: boolean;
    datatypesPass?: string;
    skipped?: boolean;
    multi?: boolean;
    showMoreButtonTextProps?: LinkProps;
    tags?: string[];
    onDeleteTag?: (tag: string) => void;
}

function DatatypeChakra({
    supportsJupyterNotebook,
    name,
    datatypeTags,
    useShortName = true,
    noOfLines = 1,
    optional = false,
    size = 'sm',
    textProps = {},
    datatypeTagProps = {},
    validator = false,
    datatypesPass = '',
    skipped = false,
    multi = false,
    tags = [],
    showMoreButtonTextProps = {},
    onDeleteTag,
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
                    margin: '2px',
                };
            case 'md':
                return {
                    fontsize: 'md',
                    badgeSize: '12px',
                    margin: '3px',
                };
            case 'lg':
                return {
                    fontSize: 'lg',
                    badgeSize: '14px',
                    margin: '3px',
                };
            case 'xl':
                return {
                    fontSize: '2rem',
                    badgeSize: '26px',
                    margin: '4px',
                };
            case 'xxl':
                return {
                    fontSize: '4rem',
                    badgeSize: '30px',
                    margin: '8px',
                };
            case 'xxxl': {
                return {
                    fontSize: '7rem',
                    badgeSize: '80px',
                    margin: '10px',
                };
            }
            default:
                return {
                    fontSize: 'sm',
                    badgeSize: 'small',
                };
        }
    }, [size]);

    return (
        <>
            <ExpandableTextChakra
                noOfLines={noOfLines}
                textProps={{ whiteSpace: 'break-spaces' }}
                showMoreTextProps={{ fontSize: fontSize, ...showMoreButtonTextProps }}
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
                                        backgroundColor={skipped ? 'gray' : '#0088d1'}
                                        color="white"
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
                                        backgroundColor={skipped ? 'gray' : '#0088d1'}
                                        color="white"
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
                                backgroundColor={skipped ? 'gray' : '#0088d1'}
                                color="white"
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
                                color={skipped ? 'gray' : '#0088d1'}
                                key={tag}
                                px="4px"
                                boxShadow="0 0 0 1px #0088d1"
                                whiteSpace="break-spaces"
                                overflowWrap="anywhere"
                                {...datatypeTagProps}
                            >
                                {tag}
                                {onDeleteTag && (
                                    <CloseIcon
                                        ml="4px"
                                        fontSize="10"
                                        onClick={() => onDeleteTag(tag)}
                                        _hover={{ color: 'gray.800', cursor: 'pointer' }}
                                    />
                                )}
                            </Badge>
                        ))}
                    </Box>
                }
            />
        </>
    );
}

export default DatatypeChakra;
