import { Button, ButtonProps, CircularProgress } from '@mui/material';
import { forwardRef } from 'react';

const LoadingButton = forwardRef(function LoadingButton(
    {
        isLoading = false,
        loaderSize = 20,
        loadingColor = 'primary',
        ...props
    }: ButtonProps & {
        isLoading?: boolean;
        loaderSize?: number;
        loadingColor?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
    },
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const handleClick = (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
        event.stopPropagation();
        event.preventDefault();
        if (props.onClick && !isLoading) {
            props.onClick(event);
        }
    };

    return (
        <Button {...props} onClick={handleClick} ref={ref}>
            {isLoading ? <CircularProgress color={loadingColor} size={loaderSize} /> : props.children}
        </Button>
    );
});

export default LoadingButton;
