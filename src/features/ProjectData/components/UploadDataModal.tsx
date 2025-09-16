import {
    Box,
    Button,
    Heading,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
} from '@chakra-ui/react';

function UploadData({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} size="full">
            <ModalContent>
                <ModalHeader py="2">
                    <Box>
                        <Heading>New Modal</Heading>
                    </Box>
                </ModalHeader>
                <ModalCloseButton />
                <ModalBody display="flex">
                    <Box alignSelf="stretch" w="100%"></Box>
                </ModalBody>

                <ModalFooter justifyContent="start">
                    <Button w="300px" colorScheme="red" mr={3} onClick={onClose}>
                        Close
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default UploadData;
