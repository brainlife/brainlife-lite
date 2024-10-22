import { ICollection } from '@/models/Collection.model';
import { Text } from '@chakra-ui/react';
import { CellContext } from '@tanstack/react-table';

export function CollectionsTableKeyCell({ getValue }: CellContext<ICollection, string | undefined>) {
    let path = getValue();
    if (path?.startsWith('OpenNeuro/')) {
        const keyTokens = (path || '').split('/');
        keyTokens.splice(2, keyTokens.length - 2);
        path = keyTokens.join('/');
    }

    // return <>{path}</>;
    return <Text whiteSpace="wrap">{path}</Text>;
}

export function CollectionsTableKeyHeader() {
    return <Text whiteSpace="wrap">ID</Text>;
}
