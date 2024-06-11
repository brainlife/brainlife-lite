import { CloseIcon } from '@chakra-ui/icons';
import { Box, ButtonGroup, IconButton, useEditableControls } from '@chakra-ui/react';
import { CheckIcon, EditIcon } from 'lucide-react';

function EditableControls() {
    const { isEditing, getSubmitButtonProps, getCancelButtonProps, getEditButtonProps } = useEditableControls();

    const editButtonProps = getEditButtonProps();
    const submitButtonProps = getSubmitButtonProps();
    const cancelButtonProps = getCancelButtonProps();

    return (
        <Box display="flex">
            {isEditing ? (
                <ButtonGroup size="sm">
                    <IconButton
                        colorScheme="green"
                        aria-label="save"
                        icon={<CheckIcon />}
                        {...submitButtonProps}
                    ></IconButton>
                    <IconButton
                        colorScheme="red"
                        aria-label="cancel"
                        icon={<CloseIcon />}
                        {...cancelButtonProps}
                    ></IconButton>
                </ButtonGroup>
            ) : (
                <Box>
                    <IconButton
                        colorScheme="orange"
                        aria-label="edit"
                        size="sm"
                        icon={<EditIcon size="20" />}
                        {...editButtonProps}
                    ></IconButton>
                </Box>
            )}
        </Box>
    );
}

export default EditableControls;
