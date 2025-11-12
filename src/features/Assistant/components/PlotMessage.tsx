import BrainlifePlotly from '@/components/Plotly';
import { Box, Card, CardContent } from '@mui/material';
import { ReactNode } from 'react';
import { IMessage, TPlotMessageContent } from '../contexts/AssistantContext.types';

function PlotMessage({ message }: { message: IMessage }) {
    console.log(message.content);
    const xAxis = (message.content as TPlotMessageContent).data.map((item) => item.x);
    const yAxis = (message.content as TPlotMessageContent).data.map((item) => item.y);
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
                    plotlyLayout={{}}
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
                    plotlyLayout={{}}
                />
            </Box>
        );
    }

    return (
        <Card
            elevation={6}
            sx={{
                overflow: 'hidden',
                borderRadius: 2,
                my: 2,
                width: '70%',
                maxHeight: '400px',
            }}
        >
            <CardContent sx={{ p: 0, pb: '0px !important' }}>{PlotElement}</CardContent>
        </Card>
    );
}

export default PlotMessage;
