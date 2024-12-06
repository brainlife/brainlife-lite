import { IBrainlifeLiteApp } from '@/models/App.model';
import { Badge, Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableTagsCell({ getValue }: CellContext<IBrainlifeLiteApp, string[]>) {
    const tags = (getValue() ?? []).sort();

    return (
        <Box>
            {tags.map((tag) => (
                <Badge
                    key={tag}
                    mr="2px"
                    mb="2px"
                    size="xs"
                    whiteSpace="break-spaces"
                    wordBreak="break-all"
                    display="inline"
                >
                    {tag}
                </Badge>
            ))}
        </Box>
    );
}

export function AppsTableTagsHeader() {
    return (
        <Box>
            <Heading size="sm">Annotations</Heading>
        </Box>
    );
}
