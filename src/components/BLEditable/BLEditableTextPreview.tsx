import { Box, Spinner, Text, Tooltip } from '@chakra-ui/react';
import { IBLEditablePreview } from './BLEditable.models';

function BlEditableTextPreview({
    isLoading,
    isEditing,
    CustomPreview,
    valueToPreview,
    previewProps,
    onIsEditing,
    placeholder = '',
}: IBLEditablePreview<string>) {
    if (isLoading) {
        return <Spinner color="primary" />;
    }

    if (CustomPreview) {
        return isEditing ? <></> : <>{CustomPreview}</>;
    }

    return (
        <Tooltip placement="top-end" label="click to edit">
            <Box overflowY="auto" maxH="200px" mr="4">
                <Text
                    {...previewProps}
                    minH="32px"
                    onClick={onIsEditing}
                    transition="ease-out 200ms"
                    py="1"
                    display="flex"
                    alignItems="center"
                    _hover={{
                        bgColor: 'hover',
                        transition: 'ease-in 200ms',
                        pl: 2,
                        cursor: 'pointer',
                        borderRadius: 'sm',
                    }}
                    color={valueToPreview ? 'black' : 'muted'}
                >
                    {valueToPreview || placeholder}
                </Text>
            </Box>
        </Tooltip>
    );
}

export default BlEditableTextPreview;
