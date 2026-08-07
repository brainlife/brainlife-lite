import { Box, Typography } from '@mui/material';
import { EInputType, IForm, IFormInputProperties, IMessage, TFormValue } from '../contexts/AssistantContext.types';
import { MULTI_SEPARATOR } from './FormPrompt';

function displayValue(field: IFormInputProperties | undefined, value: TFormValue) {
    if (value === null || value === undefined || value === '') return '—';
    if (field?.secret) return '••••••••';
    if (field?.type === EInputType.BOOLEAN_INPUT) return value ? 'Yes' : 'No';
    if (field?.options) {
        return String(value)
            .split(MULTI_SEPARATOR)
            .map((id) => field.options?.find((o) => o.id === id)?.option ?? id)
            .join(', ');
    }
    return String(value);
}

// Renders an answered FORM as the user's reply bubble; the active (unanswered)
// form is rendered above the chat input by FormPrompt instead.
function FormMessage({ message }: { message: IMessage }) {
    const form = message.content as IForm;
    const responses = form.response?.content?.responses;
    if (!responses) return null;

    const fields = form.fields ?? [];
    return (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Box
                sx={{
                    backgroundColor: 'primary.main',
                    color: 'white',
                    padding: '10px 18px',
                    borderRadius: '20px',
                    maxWidth: '60%',
                }}
            >
                {responses.length === 0 && <Typography variant="body1">{form.submitLabel ?? 'Confirmed'}</Typography>}
                {responses.map((r) => {
                    const field = fields.find((f) => f.id === r.id);
                    return (
                        <Typography key={r.id} variant="body1">
                            <strong>{field?.label ?? r.id}:</strong> {displayValue(field, r.value)}
                        </Typography>
                    );
                })}
            </Box>
        </Box>
    );
}

export default FormMessage;
