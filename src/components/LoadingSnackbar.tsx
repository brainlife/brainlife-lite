import { CardContent, LinearProgress } from '@mui/material';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { CustomContentProps, SnackbarContent } from 'notistack';
import { forwardRef } from 'react';

declare module 'notistack' {
    interface VariantOverrides {
        loading: {
            percentageComplete: number;
        };
    }
}

const LoadingSnackbar = forwardRef<
    HTMLDivElement,
    CustomContentProps & {
        percentageComplete: number;
    }
>(function LoadingSnackbar({ message, percentageComplete }, ref) {
    return (
        <SnackbarContent ref={ref}>
            <Card
                style={{
                    backgroundColor: 'var(--mui-palette-info-main)',
                    color: 'white',
                }}
            >
                <CardContent sx={{ padding: '6px 16px 6px 20px', minWidth: 288, maxWidth: 288 }}>
                    <Typography variant="body2" sx={{ marginBottom: '0.5rem' }}>
                        {message || 'Lorem ipsum dolor eaiorgaoirgneonrig  sit amet, consectetur adipiscing elit.'}
                    </Typography>
                    <LinearProgress color="primary" variant="determinate" value={percentageComplete} />
                </CardContent>
            </Card>
        </SnackbarContent>
    );
});

export default LoadingSnackbar;
