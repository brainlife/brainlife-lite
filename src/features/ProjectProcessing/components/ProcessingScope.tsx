import { Box, Button, Chip, Typography } from '@mui/material';
import useProcessingScope from '../hooks/useProcessingScope';
import { PROCESSING_SCOPE_KEYS, PROCESSING_SCOPE_LABELS } from '../hooks/useProcessingScope.helpers';

function ProcessingScope() {
    const { scope, hasScope, clearScope } = useProcessingScope();

    if (!hasScope) return null;

    return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
                Scope:
            </Typography>
            {PROCESSING_SCOPE_KEYS.map((key) => {
                const value = scope[key];
                if (!value) return null;
                return <Chip key={key} size="small" label={`${PROCESSING_SCOPE_LABELS[key]}: ${value}`} />;
            })}
            <Button size="small" onClick={clearScope}>
                Clear
            </Button>
        </Box>
    );
}

export default ProcessingScope;
