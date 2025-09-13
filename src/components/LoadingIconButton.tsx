import { CircularProgress, CircularProgressProps, IconButton, IconButtonProps } from '@mui/material';
import { forwardRef } from 'react';

const LoadingIconButton = forwardRef(function LoadingIconButton(
    {
        isLoading = false,
        loaderSize = 20,
        loadingColor = 'primary',
        children,
        ...props
    }: IconButtonProps & { isLoading?: boolean; loaderSize?: number; loadingColor?: CircularProgressProps['color'] },
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    return (
        <IconButton {...props} ref={ref}>
            {isLoading ? <CircularProgress size={loaderSize} color={loadingColor} /> : children}
        </IconButton>
    );
});

export default LoadingIconButton;
