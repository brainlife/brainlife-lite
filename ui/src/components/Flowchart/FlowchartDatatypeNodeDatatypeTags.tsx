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
        <Box>
            {datatypeTags.map((tag, index) => {
                if (typeof tag === 'string') {
                    return (
                        <Badge fontSize="10" color="gray" m="2px" key={index}>
                            {tag}
                        </Badge>
                    );
                } else {
                    return (
                        <Badge fontSize="12" color="gray" m="2px" key={tag._id}>
                            {tag.datatype_tag}
                        </Badge>
                    );
                }
            })}
        </Box>
    );
}

export default FlowchartDatatypeNodeDatatypeTags;
