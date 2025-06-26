import { IDataset } from '@/models/Dataset.model';
import { Badge, Box } from '@chakra-ui/react';
import ExpandableTextChakra from '@/components/ExpandableTextChakra';
import { CellContext } from '@tanstack/react-table';

export function DataTableTagsCell({ getValue }: CellContext<IDataset, unknown>) {
    const tags = getValue<string[]>() ?? [];
    return (
        <ExpandableTextChakra
            textProps={{ whiteSpace: 'wrap', fontSize: 'xs', wordBreak: 'break-word' }}
            text={
                <Box>
                    {tags.map((tag) => (
                        <Badge
                            key={tag}
                            variant="subtle"
                            color="gray"
                            mr="2px"
                            mb="2px"
                            size="xs"
                            whiteSpace="break-spaces"
                            wordBreak="break-all"
                            overflowWrap="anywhere"
                        >
                            {tag}
                        </Badge>
                    ))}
                </Box>
            }
            noOfLines={1}
        />
    );
}
