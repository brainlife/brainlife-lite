import { Tag, TagCloseButton, TagCloseButtonProps, TagLabel, TagLabelProps, TagProps } from '@chakra-ui/react';
import { PropsWithChildren } from 'react';

function DeletableDatasetTag({
    tagCloseButtonProps = {},
    tagLabelProps = {},
    tagProps = {},
    children,
}: PropsWithChildren<{
    tagProps?: TagProps;
    tagLabelProps?: TagLabelProps;
    tagCloseButtonProps?: TagCloseButtonProps;
}>) {
    return (
        <Tag
            variant="outline"
            fontSize="14px"
            textTransform="uppercase"
            fontWeight="bold"
            minH="0"
            borderRadius="2px"
            marginRight="4px"
            {...tagProps}
        >
            <TagLabel {...tagLabelProps}>{children}</TagLabel>
            <TagCloseButton width="1.1rem" height="1.1rem" {...tagCloseButtonProps} />
        </Tag>
    );
}

export default DeletableDatasetTag;
