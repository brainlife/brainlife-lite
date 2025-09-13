import { Typography } from '@mui/material';
import { TrafficCone } from 'lucide-react';

function SecondaryDwi() {
    return (
        <Typography variant="body2" color="warning" sx={{ display: 'flex' }}>
            <TrafficCone color="orange" style={{ marginRight: '8px' }} size={20} />
            No validation support for this datatype yet.
        </Typography>
    );
}

export default SecondaryDwi;
