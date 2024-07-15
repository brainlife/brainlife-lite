import DisplayReadMe from '@components/Markdown/DisplayReadme';
import { Box, useToast } from '@chakra-ui/react';
import BLEditableText from '@components/BLEditable/BLEditableText';
import useGetProjectById from '@hooks/useGetProjectById';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectDetailsReadMe() {
    const toast = useToast();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useGetProjectById(projectId);
    const { mutate, isPending } = useUpdateProjectById();
    const [projectReadMe, setProjectReadMe] = useState('');

    useEffect(() => {
        if (!data) return;
        setProjectReadMe(data.readme || '');
    }, [data]);

    const handleChange = (text: string) => {
        setProjectReadMe(text);
    };

    const handleSave = () => {
        if (!projectId) return;
        mutate(
            {
                _id: projectId,
                readme: projectReadMe || '',
            },
            {
                onSuccess: () => {
                    toast({
                        status: 'success',
                        title: 'Project description updated',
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
        <Box>
            <BLEditableText
                placeholder="My readme..."
                isTextArea={true}
                textAreaRows={12}
                valueToEdit={projectReadMe}
                isLoading={isPending}
                CustomPreview={<DisplayReadMe readmeText={projectReadMe} />}
                previewProps={{ fontSize: 'md', whiteSpace: 'break-spaces' }}
                inputProps={{ fontSize: 'md' }}
                onChange={handleChange}
                onSave={handleSave}
            />
        </Box>
    );
}

export default EditProjectDetailsReadMe;
