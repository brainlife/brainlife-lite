import ExpandableText from '@/components/ExpandableText';
import { IApp } from '@/models/App.model';
import { Badge, Box, Heading, ModalBody, Text } from '@chakra-ui/react';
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
                        <Heading size="md" mb="1" whiteSpace="break-spaces">
                            {selectedApp?.name || ''}
                            {selectedApp?.github && (
                                <Badge fontSize="lg" ml="2">
                                    {selectedApp?.github}
                                </Badge>
                            )}
                            {selectedApp?.github_branch && (
                                <Badge fontSize="lg" ml="2">
                                    {selectedApp?.github_branch}
                                </Badge>
                            )}
                        </Heading>
                        <ExpandableText
                            noOfLines={1}
                            showMoreColor="secondary.200"
                            text={
                                <Text fontSize="sm">
                                    {selectedApp?.desc_override || selectedApp?.desc || 'No description'}
                                </Text>
                            }
                        />
                    </Box>
                </Box>

                <AddRuleModalConfigureRuleForm selectedApp={selectedApp} onBack={onBack} onClose={onClose} />
            </Box>
        </ModalBody>
    );
}

export default AddRuleModalConfigureRule;
