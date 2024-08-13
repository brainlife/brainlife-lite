import { IDataset } from '@/models/Dataset.model';
import { Badge, Box } from '@chakra-ui/react';
import ExpandableText from '@components/ExpandableText';
import { CellContext } from '@tanstack/react-table';

export function DataTableTagsCell({ getValue }: CellContext<IDataset, unknown>) {
    const tags = getValue<string[]>() ?? [];
    return (
        <ExpandableText
            text={
                <Box>
                    {tags.map((tag) => (
                        <Badge
                            key={tag}
                            mr="2px"
                            mb="2px"
                            size="xs"
                            whiteSpace="wrap"
                            wordBreak="break-all"
                            display="inline"
                        >
                            {tag}
                        </Badge>
                    ))}
                </Box>
            }
            noOfLines={3}
        />
    );
}
