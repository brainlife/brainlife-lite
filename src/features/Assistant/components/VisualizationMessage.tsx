import { Box, Card, CardContent } from '@mui/material';
import { IMessage } from '../contexts/AssistantContext.types';

function VisualizationMessage({ message }: { message: IMessage }) {
    return (
        <Card
            elevation={6}
            sx={{
                width: '100%',
                overflow: 'hidden',
                borderRadius: 2,
                my: 2,
                mb: 0,
            }}
        >
            <CardContent sx={{ p: 0, pb: '0px !important' }}>
                <Box
                    sx={{
                        width: '100%',
                        height: '500px',
                    }}
                >
                    <iframe
                        src={message.content.url}
                        width="100%"
                        height="100%"
                        title="Neuroglancer Visualization"
                        allow="accelerometer; gyroscope; magnetometer"
                    />
                </Box>
            </CardContent>
        </Card>
    );
}

export default VisualizationMessage;
