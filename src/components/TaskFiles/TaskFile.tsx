import { getAuth } from '@/Auth';
import { ITaskFile } from '@/hooks/useGetTaskFilesByTaskId';
import { Text, Th, Tr } from '@chakra-ui/react';
import prettyBytes from 'pretty-bytes';
import { useState } from 'react';

const getDownloadURLForFile = (filePath: string, taskId: string) => {
    const { jwt } = getAuth();
    const url = `${import.meta.env.VITE_AMARETTI_API_URL}tasks/download/${taskId}/${filePath}?at=${jwt}`;
    return url;
};

function TaskFile({ file, taskId, depth, path }: { file: ITaskFile; path: string; taskId: string; depth: number }) {
    const prettySize = prettyBytes(file.attrs.size || 0);
    // TODO: implement file viewer
    // const [fileViewerOpen, setFileViewerOpen] = useState(false);

    const handleSelectFile = () => {
        const downloadPath = getDownloadURLForFile(path, taskId);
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

export default TaskFile;
