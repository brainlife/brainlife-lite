import BrainlifePlotly from '@/components/Plotly';
import { Box, Card } from '@mui/material';
import { ReactNode } from 'react';
import { IMessage, TPlotMessageContent } from '../contexts/AssistantContext.types';
import MessageFeedback from './MessageFeedback';

function PlotMessage({ message }: { message: IMessage }) {
    const content = message.content as Partial<TPlotMessageContent> | undefined;
    if (!Array.isArray(content?.data)) return null;
    const xAxis = content.data.map((item) => item?.x);
    const yAxis = content.data.map((item) => item?.y);

    const { title, xLabel, yLabel } = content;

    let PlotElement: ReactNode;

    if (content.type === 'LINE') {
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
