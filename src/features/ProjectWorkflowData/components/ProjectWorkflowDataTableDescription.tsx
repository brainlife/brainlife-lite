import { IDataset } from '@/models/Dataset.model';
import { Box, Text } from '@chakra-ui/react';
import ExpandableText from '@components/ExpandableText';
import { CellContext } from '@tanstack/react-table';

export function ProjectWorkflowDescriptionCell({ row, getValue }: CellContext<IDataset, unknown>) {
    const datatype = row.original?.datatype;
    const value = getValue<string>();
    if (!value) {
        return null;
    }
    const description = datatype?.desc;
    return (
        <Box>
            <Text whiteSpace="wrap" fontSize="sm">
                {value}
            </Text>
            <ExpandableText
                textProps={{ fontSize: 'sm', color: 'muted', whiteSpace: 'break-spaces' }}
                text={<Box fontSize="xs">{description}</Box>}
                noOfLines={1}
            />
        </Box>
    );
}
