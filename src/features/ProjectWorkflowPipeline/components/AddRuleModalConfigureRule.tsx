import ExpandableText from '@/components/ExpandableText';
import { IApp } from '@/models/App.model';
import { Avatar, Badge, Box, Heading, ModalBody, Text } from '@chakra-ui/react';
import AddRuleModalConfigureRuleForm from './AddRuleModalConfigureRuleForm';

function AddRuleModalConfigureRule({
    onBack,
    selectedApp,
    onClose,
}: {
    onBack: () => void;
    selectedApp: IApp;
    onClose: () => void;
}) {
    return (
        <ModalBody py="0" mb="0" mx="16">
            <Box>
                <Box>
                    <Box width="100%">
                        <Box display="flex">
                            <Avatar mr="4" w="50px" h="50px" src={selectedApp.avatar} />
                            <Box>
                                <Heading size="md" mb="1" whiteSpace="break-spaces">
                                    {selectedApp?.name || ''}
                                    {selectedApp?.github && (
                                        <Badge fontSize="md" ml="2">
                                            {selectedApp?.github}
                                        </Badge>
                                    )}
                                    {selectedApp?.github_branch && (
                                        <Badge fontSize="md" ml="2">
                                            {selectedApp?.github_branch}
                                        </Badge>
                                    )}
                                </Heading>
                                <ExpandableText
                                    noOfLines={1}
                                    showMoreColor="secondary.200"
                                    text={
                                        <Text color="muted" fontSize="sm">
                                            {selectedApp?.desc_override || selectedApp?.desc || 'No description'}
                                        </Text>
                                    }
                                />
                            </Box>
                        </Box>
                    </Box>
                </Box>

                <AddRuleModalConfigureRuleForm selectedApp={selectedApp} onBack={onBack} onClose={onClose} />
            </Box>
        </ModalBody>
    );
}

export default AddRuleModalConfigureRule;
