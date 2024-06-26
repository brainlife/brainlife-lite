import { CloseIcon } from '@chakra-ui/icons';
import { ButtonGroup, IconButton, Box, Tooltip } from '@chakra-ui/react';
import { CheckIcon, EditIcon } from 'lucide-react';

export interface IBLEditableControls {
    isEditing: boolean;
    onIsEditing: (value: boolean) => void;
    onSave: () => void;
    onCancel: () => void;
    isLoading: boolean;
}

function BLEditableControls({ isEditing, onIsEditing, onSave, onCancel, isLoading }: IBLEditableControls) {
    if (isLoading) {
        return <></>;
    }

    return (
        <Box>
            {isEditing ? (
                <ButtonGroup size="sm">
                    <IconButton
                        onClick={() => onSave()}
                        colorScheme="green"
                        aria-label="save"
                        icon={<CheckIcon />}
                    ></IconButton>
                    <IconButton
                        onClick={() => onCancel()}
                        colorScheme="red"
                        aria-label="cancel"
                        icon={<CloseIcon />}
                    ></IconButton>
                </ButtonGroup>
            ) : (
                <Box>
                    <Tooltip label="Click to edit" placement="top">
                        <IconButton
                            onClick={() => onIsEditing(true)}
                            colorScheme="orange"
                            aria-label="edit"
                            size="sm"
                            icon={<EditIcon size={20} />}
                        ></IconButton>
                    </Tooltip>
                </Box>
            )}
        </Box>
    );
}

export default BLEditableControls;
