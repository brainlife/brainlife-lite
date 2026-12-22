import { Box, BoxProps } from '@mui/material';
import { toSxArray } from '@/ui/sx.helpers';

function DatasetProvenanceGraphDetailBoxFrame({ sx, ...boxProps }: Omit<BoxProps, 'component'>) {
    return (
        <Box
            position="absolute"
            bottom="5px"
            left="5px"
            width="40%"
            height="45%"
            minWidth="350px"
            minHeight="180px"
            zIndex={999}
            borderRadius="8px"
            padding="0.8rem"
            overflow="auto"
            bgcolor="white"
            {...boxProps}
            sx={[{ borderWidth: '4px', borderStyle: 'solid' }, ...toSxArray(sx)]}
        />
    );
}

export default DatasetProvenanceGraphDetailBoxFrame;
