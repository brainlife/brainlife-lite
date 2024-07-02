import { Box, Card, CardBody, IconButton, Text, useToast } from '@chakra-ui/react';
import { TrashIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import BLEditableText from '../../components/BLEditable/BLEditableText';
import Markdown from '../../components/Markdown/Markdown';
import useGetProjectById from '../../hooks/useGetProjectById';
import useUpdateProjectById from '../../hooks/useUpdateProjectById';

function EditProjectPermissionsAgreement({ agreement, _id }: { _id?: string | undefined; agreement?: string }) {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [agreementText, setAgreementText] = useState('');

    useEffect(() => {
        if (agreement) setAgreementText(agreement);
    }, [agreement]);

    const agreements = data?.agreements || [];

    const handleChange = (newVal: string) => {
        setAgreementText(newVal);
    };

    const handleSave = () => {
        if (!projectId) return;
        const newAgreements = [...agreements];
        const index = newAgreements.findIndex((agreement) => agreement._id === _id);
        if (index < 0) return;

        newAgreements[index] = { ...newAgreements[index], agreement: agreementText };
        mutate(
            { _id: projectId, agreements: newAgreements },
            {
                onSuccess: () => {
                    toast({
                        title: 'Updated agreement',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    const handleRemoveAgreement = () => {
        if (!projectId) return;
        const newAgreements = agreements.filter((agreement) => agreement._id !== _id);
        mutate(
            { _id: projectId, agreements: newAgreements },
            {
                onSuccess: () => {
                    toast({
                        title: 'Removed agreement',
                        status: 'success',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
                onError: () => {
                    toast({
                        status: 'error',
                        title: 'There was an error',
                        position: 'top-right',
                        isClosable: true,
                    });
                },
            }
        );
    };

    return (
        <Card mb="4" variant="outline">
            <CardBody p="4">
                <Box width="100%" display="flex" alignItems="flex-start">
                    {/* <EditableText
                        placeholder="My data management agreement..."
                        isTextArea={true}
                        textToEdit={agreementText || ''}
                        isLoading={isPending}
                        CustomPreview={
                            agreement ? (
                                <Box
                                    maxH="300px"
                                    overflowY="auto"
                                    border="2px solid #f6f8fa"
                                    padding={2}
                                    borderRadius="md"
                                >
                                    <Markdown markdown={agreement || ''} />
                                </Box>
                            ) : (
                                <Text color="warning">Agreement is empty</Text>
                            )
                        }
                        editableProps={{ fontSize: 'md', whiteSpace: 'break-spaces', width: '100%' }}
                        editableInputProps={{ fontSize: 'md' }}
                        onChange={(newVal) => handleChange(newVal)}
                        onSave={handleSave}
                    /> */}
                    <BLEditableText
                        placeholder="My data management agreement..."
                        isTextArea={true}
                        textAreaRows={12}
                        valueToEdit={agreementText || ''}
                        isLoading={isPending}
                        CustomPreview={
                            <Box w="100%" pr="4">
                                {agreement ? (
                                    <Box maxH="300px" width="100%" overflowY="auto" padding={2} borderRadius="md">
                                        <Markdown markdown={agreement || ''} />
                                    </Box>
                                ) : (
                                    <Text color="warning">Agreement is empty</Text>
                                )}
                            </Box>
                        }
                        previewProps={{ fontSize: 'md', whiteSpace: 'break-spaces', width: '100%' }}
                        inputProps={{ fontSize: 'md' }}
                        onChange={handleChange}
                        onSave={handleSave}
                    />
                    <IconButton
                        isLoading={isPending}
                        onClick={handleRemoveAgreement}
                        aria-label="remove"
                        colorScheme="red"
                        ml={6}
                        size="sm"
                        icon={<TrashIcon size={18} />}
                    />
                </Box>
            </CardBody>
        </Card>
    );
}

export default EditProjectPermissionsAgreement;
