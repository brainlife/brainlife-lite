import BrainlifePlotly from '@/components/Plotly';
import { Box, Card } from '@mui/material';
import { ReactNode } from 'react';
import { IMessage, TPlotMessageContent } from '../contexts/AssistantContext.types';
import MessageFeedback from './MessageFeedback';

function PlotMessage({ message }: { message: IMessage }) {
    if (!Array.isArray(message.content?.data)) return null;
    const xAxis = (message.content as TPlotMessageContent).data.map((item) => item?.x);
    const yAxis = (message.content as TPlotMessageContent).data.map((item) => item?.y);

    const title = message.content.title;
    const xLabel = message.content.xLabel;
    const yLabel = message.content.yLabel;

    let PlotElement: ReactNode;

    if (message.content.type === 'LINE') {
        PlotElement = (
            <BrainlifePlotly
                plotlyData={[
                    {
                        x: xAxis,
                        y: yAxis,
                    },
                ]}
                plotlyLayout={{
                    ...(title ? { title } : {}),
                    ...(xLabel ? { xaxis: { title: xLabel } } : {}),
                    ...(yLabel ? { yaxis: { title: yLabel } } : {}),
                }}
            />
        );
    } else {
        PlotElement = (
            <BrainlifePlotly
                plotlyData={[
                    {
                        type: 'bar',
                        x: xAxis,
                        y: yAxis,
                    },
                ]}
                plotlyLayout={{
                    ...(title ? { title } : {}),
                    ...(xLabel ? { xaxis: { title: xLabel } } : {}),
                    ...(yLabel ? { yaxis: { title: yLabel } } : {}),
                }}
            />
        );
    }

    return (
        <Box sx={{ width: '70%' }}>
            <Card elevation={6} sx={{ mt: 2, maxHeight: 400 }}>
                {PlotElement}
            </Card>
            <MessageFeedback message={message} />
        </Box>
    );
}

export default PlotMessage;
