import { IBrainlifeLiteApp } from '@/models/App.model';
import { Badge, Box, Heading } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function AppsTableTagsCell({ getValue, column, row }: CellContext<IBrainlifeLiteApp, string[]>) {
    if (row.getIsExpanded()) {
        return '';
    }

    const value = (getValue() || []).sort();
    return (
        <Box whiteSpace="wrap">
            {value.map((tag) => (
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
            <Heading size="sm">Tags</Heading>
        </Box>
    );
}
