import { IDataset } from '@/models/Dataset.model';
import { Badge, Box } from '@chakra-ui/react';
import ExpandableText from '@components/ExpandableText';
import { CellContext } from '@tanstack/react-table';

export function ProjectWorkflowDataTableTagsCell({ getValue }: CellContext<IDataset, unknown>) {
    const tags = getValue<string[]>() ?? [];
    return (
        <ExpandableText
            text={
                <Box whiteSpace="break-spaces">
                    {tags.map((tag) => (
                        <Badge key={tag} p="1" m="2px">
                            {tag}
                        </Badge>
                    ))}
                </Box>
            }
            noOfLines={3}
        />
    );
}
