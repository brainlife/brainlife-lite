import { Box, Badge } from '@chakra-ui/react';

function FlowchartDatatypeNodeDatatypeTags({
    datatypeTags = [],
}: {
    datatypeTags: (
        | string
        | {
              _id: string;
              desc: string;
              datatype_tag: string;
          }
    )[];
}) {
    return (
        <Box overflowX="hidden" overflowY="auto" lineHeight="0.4">
            {datatypeTags.map((tag) => {
                if (typeof tag === 'string') {
                    return (
                        <Badge
                            fontSize="6px"
                            size="xs"
                            color="gray"
                            lineHeight="normal"
                            colorScheme="primary"
                            key={tag}
                            px="1px"
                            whiteSpace="break-spaces"
                            overflowWrap="anywhere"
                            m="1px"
                        >
                            {tag}
                        </Badge>
                    );
                } else {
                    return (
                        <Badge
                            fontSize="6px"
                            size="xs"
                            color="gray"
                            m="1px"
                            lineHeight="normal"
                            colorScheme="primary"
                            key={tag._id}
                            p="2px"
                            whiteSpace="break-spaces"
                            overflowWrap="anywhere"
                        >
                            {tag.datatype_tag}
                        </Badge>
                    );
                }
            })}
        </Box>
    );
}

export default FlowchartDatatypeNodeDatatypeTags;
