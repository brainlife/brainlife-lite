import { CircularProgress, IconButton, IconButtonProps, Tooltip } from '@mui/material';
import { RefreshCcw } from 'lucide-react';

function RefreshIconButton({
    iconSize = 20,
    loaderSize = 20,
    isLoading = false,
    tooltip = undefined,
    ...iconButtonProps
}: {
    iconSize?: number;
    loaderSize?: number;
    isLoading?: boolean;
    tooltip?: string | React.ReactNode;
} & IconButtonProps) {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (iconButtonProps.onClick && !isLoading) {
            iconButtonProps.onClick(e);
        }
    };

    return (
        <Tooltip title={tooltip} placement="top">
            <IconButton {...iconButtonProps} onClick={handleClick} aria-label="refresh">
                {isLoading ? <CircularProgress size={loaderSize} /> : <RefreshCcw size={iconSize} />}
            </IconButton>
        </Tooltip>
    );
}

export default RefreshIconButton;
