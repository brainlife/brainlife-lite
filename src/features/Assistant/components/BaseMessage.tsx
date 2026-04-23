import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { EMessageType, IMessage } from '../contexts/AssistantContext.types';
import PlotMessage from './PlotMessage';
import TextMessage from './TextMessage';
import VisualizationMessage from './VisualizationMessage';

function BaseMessage({ message }: { message: IMessage }) {
    let MessageElement: ReactNode;
    if (message.type === EMessageType.TEXT) {
        MessageElement = <TextMessage message={message} />;
    } else if (message.type === EMessageType.PLOT) {
        MessageElement = <PlotMessage message={message} />;
    } else if (message.type === EMessageType.VISUALIZATION) {
        MessageElement = <VisualizationMessage message={message} />;
    } else {
        MessageElement = <></>;
    }

    return <Box sx={{ mt: 6 }}>{MessageElement}</Box>;
}

export default BaseMessage;
