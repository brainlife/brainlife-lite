import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { EMessageType, IMessage } from '@/domains/assistant/Assistant.model';
import FormMessage from './FormMessage';
import PlanMessage from './PlanMessage';
import PlotMessage from './PlotMessage';
import ReasoningMessage from './ReasoningMessage';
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
    } else if (message.type === EMessageType.FORM) {
        MessageElement = <FormMessage message={message} />;
    } else if (message.type === EMessageType.PLAN) {
        MessageElement = <PlanMessage message={message} />;
    } else if (message.type === EMessageType.REASONING) {
        MessageElement = <ReasoningMessage message={message} />;
    } else {
        MessageElement = <></>;
    }

    const compact = message.type === EMessageType.PLAN || message.type === EMessageType.REASONING;
    return <Box sx={{ mt: compact ? 3 : 6 }}>{MessageElement}</Box>;
}

export default BaseMessage;
