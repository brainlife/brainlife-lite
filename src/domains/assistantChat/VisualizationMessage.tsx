import { Box, Card } from '@mui/material';
import { IMessage } from '@/domains/assistant/Assistant.model';
import MessageFeedback from './MessageFeedback';
import { safeIframeUrl } from '@/domains/assistant/Panel.helpers';

function VisualizationMessage({ message }: { message: IMessage }) {
    const url = safeIframeUrl((message.content as { url?: unknown }).url);
    if (!url) return null;

    return (
        <Box>
            <Card elevation={6} sx={{ mt: 2 }}>
                <Box
                    component="iframe"
                    src={url}
                    title="Neuroglancer Visualization"
                    allow="accelerometer; gyroscope; magnetometer"
                    sx={{ display: 'block', width: '100%', height: 500, border: 0 }}
                />
            </Card>
            <MessageFeedback message={message} />
        </Box>
    );
}

export default VisualizationMessage;
