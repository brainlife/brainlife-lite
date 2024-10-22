import { ICollection } from '@/models/Collection.model';
import { Heading, Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableAuthorsCell({ getValue }: CellContext<ICollection, string[] | undefined>) {
    const authorsList = getValue();
    const authorsAsString = authorsList?.join(', ');
    return <Text whiteSpace="wrap">{authorsAsString}</Text>;
}

export function CollectionsTableAuthorsHeader() {
    return <Heading size="sm">Authors</Heading>;
}
