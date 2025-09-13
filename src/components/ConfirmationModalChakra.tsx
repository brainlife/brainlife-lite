import {
    Box,
    Button,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
} from '@chakra-ui/react';

function ConfirmationModalChakra({
    title,
    isOpen,
    onClose,
    modalContent,
    okButtonText = 'Continue',
    cancelButtonText = 'Cancel',
    isLoading = false,
}: {
    title: string;
    isOpen: boolean;
    onClose: (value: boolean) => void;
    modalContent: JSX.Element;
    cancelButtonText?: string;
    okButtonText?: string;
    isLoading?: boolean;
}) {
    return (
        <Modal isOpen={isOpen} onClose={() => onClose(false)}>
            <ModalOverlay />
            <ModalContent>
                <ModalHeader pr="12">{title}</ModalHeader>
                <ModalCloseButton />
                <ModalBody>{modalContent}</ModalBody>
                <ModalFooter display="flex" justifyContent="space-between">
                    <Button w="48%" colorScheme="red" onClick={() => onClose(false)}>
                        {cancelButtonText}
                    </Button>
                    <Button w="48%" colorScheme="green" isLoading={isLoading} onClick={() => onClose(true)}>
                        {okButtonText}
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ConfirmationModalChakra;
