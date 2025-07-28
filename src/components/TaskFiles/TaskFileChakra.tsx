import { getAuth } from '@/Auth';
import { ITaskFile } from '@/hooks/useGetTaskFilesByTaskIdAndParam';
import { Text, Th, Tr, useToast } from '@chakra-ui/react';
import prettyBytes from 'pretty-bytes';

const getDownloadURLForFile = (filePath: string, taskId: string) => {
    const { jwt } = getAuth();
    const url = `${import.meta.env.VITE_AMARETTI_API_URL}tasks/download/${taskId}/${filePath}?at=${jwt}`;
    return url;
};

function TaskFileChakra({
    file,
    taskId,
    depth,
    path,
}: {
    file: ITaskFile;
    path: string;
    taskId: string;
    depth: number;
}) {
    const prettySize = prettyBytes(file.attrs.size || 0);
    const toast = useToast();
    // TODO: implement file viewer
    // const [fileViewerOpen, setFileViewerOpen] = useState(false);

    const handleSelectFile = () => {
        const downloadPath = getDownloadURLForFile(path, taskId);
        toast({
            title: 'File downloading',
            status: 'info',
            position: 'top-right',
            isClosable: true,
        });
        document.location = downloadPath;
    };

    return (
        <Tr _hover={{ bgColor: 'hover', cursor: 'pointer' }} onClick={handleSelectFile}>
            <Th whiteSpace="wrap" bgColor="R">
                <Text fontFamily="Monaco" ml={depth * 4} textTransform="initial" fontSize="xs">
                    {file.filename || ''}
                </Text>
            </Th>
            <Th w="100px" textAlign="left">
                <Text fontWeight="normal" textTransform="initial" fontSize="xs">
                    {prettySize}
                </Text>
            </Th>
            <Th width="100px" textAlign="left">
                <Text fontWeight="normal" textTransform="initial" fontSize="xs">
                    {file.attrs.mode_string}
                </Text>
            </Th>
        </Tr>
    );
}

export default TaskFileChakra;
