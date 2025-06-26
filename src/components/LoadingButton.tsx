import { Button, ButtonProps, CircularProgress } from '@mui/material';

function LoadingButton({
    isLoading = false,
    loadingColor = 'primary',
    ...props
}: ButtonProps & {
    isLoading?: boolean;
    loadingColor?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
}) {
    return (
        <Button {...props}>{isLoading ? <CircularProgress color={loadingColor} size={20} /> : props.children}</Button>
    );
}

export default LoadingButton;
