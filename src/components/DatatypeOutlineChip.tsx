import { Chip } from '@mui/material';
import { ChipStyle } from './DatatypeNext.consts';

function DatatypeOutlineChip({
    label,
    color,
    chipStyle,
    title,
    onDelete,
}: {
    label: string;
    color: string;
    chipStyle: ChipStyle;
    title?: string;
    onDelete?: () => void;
}) {
    return (
        <Chip
            label={label}
            variant="outlined"
            title={title}
            onDelete={onDelete}
            sx={{
                height: 'auto',
                lineHeight: 'normal',
                maxWidth: 140,
                borderRadius: '6px',
                fontSize: `${chipStyle.fontSize}px`,
                color,
                borderColor: color,
                bgcolor: 'background.paper',
                '& .MuiChip-label': {
                    px: `${chipStyle.padding}px`,
                    py: `${chipStyle.padding / 3}px`,
                    lineHeight: 'normal',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: 'block',
                },
                '& .MuiChip-deleteIcon': {
                    fontSize: `${chipStyle.fontSize + 4}px`,
                    color: 'inherit',
                    ml: `0px`,
                    mr: '4px',
                },
            }}
        />
    );
}

export default DatatypeOutlineChip;
