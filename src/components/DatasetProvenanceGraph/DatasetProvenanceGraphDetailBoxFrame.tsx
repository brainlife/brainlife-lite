import { Box, BoxProps } from '@mui/material';

function DatasetProvenanceGraphDetailBoxFrame({ sx, ...boxProps }: BoxProps) {
    return (
        <Box
            {...boxProps}
            sx={[
                {
                    position: 'absolute',
                    bottom: '5px',
                    left: '5px',
                    width: '40%',
                    height: '45%',
                    minWidth: '350px',
                    minHeight: '180px',
                    zIndex: 999,
                    borderRadius: '8px',
                    padding: '0.8rem',
                    overflowY: 'auto',
                    borderWidth: '4px',
                    borderStyle: 'solid',
                    backgroundColor: 'white',
                },
                ...(Array.isArray(sx) ? sx : [sx]),
            ]}
        />
    );
}

export default DatasetProvenanceGraphDetailBoxFrame;
