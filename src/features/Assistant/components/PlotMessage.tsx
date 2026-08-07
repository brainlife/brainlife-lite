import BrainlifePlotly from '@/components/Plotly';
import { Box, Card, CardContent } from '@mui/material';
import { ReactNode } from 'react';
import { IMessage, TPlotMessageContent } from '../contexts/AssistantContext.types';
import MessageFeedback from './MessageFeedback';

function PlotMessage({ message }: { message: IMessage }) {
    const xAxis = (message.content as TPlotMessageContent).data.map((item) => item.x);
    const yAxis = (message.content as TPlotMessageContent).data.map((item) => item.y);

    const title = message.content.title;
    const xLabel = message.content.xLabel;
    const yLabel = message.content.yLabel;

    let PlotElement: ReactNode;

    if (message.content.type === 'LINE') {
        PlotElement = (
            <Box>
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
            </Box>
        );
    } else {
        PlotElement = (
            <Box>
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
            </Box>
        );
    }

    return (
        <Box sx={{ width: '70%' }}>
            <Card
                elevation={6}
                sx={{
                    overflow: 'hidden',
                    borderRadius: 2,
                    my: 2,
                    mb: 0,
                    maxHeight: '400px',
                }}
            >
                <CardContent sx={{ p: 0, pb: '0px !important' }}>{PlotElement}</CardContent>
            </Card>
            <MessageFeedback message={message} />
        </Box>
    );
}

export default PlotMessage;
