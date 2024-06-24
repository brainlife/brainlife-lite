import { Spinner, EditablePreview as ChakraEditablePreview, useEditableState } from '@chakra-ui/react';

function EditablePreview({ isLoading, CustomPreview }: { isLoading: boolean; CustomPreview: JSX.Element | undefined }) {
    const { isEditing } = useEditableState();
    if (isLoading) {
        return <Spinner color="primary" />;
    }

    if (CustomPreview) {
        return isEditing ? <></> : <>{CustomPreview}</>;
    }

    return <ChakraEditablePreview />;
}

export default EditablePreview;
