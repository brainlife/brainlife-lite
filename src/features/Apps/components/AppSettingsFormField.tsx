import { Box, Checkbox, Stack, TextField, Typography } from '@mui/material';
import { ComponentProps, ReactNode, useId } from 'react';

export const SETTINGS_FORM_MAX_WIDTH = 900;

export const settingsCardSx = {
    p: 3,
    mb: 4,
    bgcolor: 'background.paper',
    boxShadow: 2,
    borderColor: 'divider',
};

export function SettingsTextField(props: ComponentProps<typeof TextField>) {
    return <TextField size="small" margin="dense" fullWidth {...props} />;
}

export function SettingsFormField({
    label,
    required = false,
    helperText,
    children,
}: {
    label: string;
    required?: boolean;
    helperText?: string;
    children: ReactNode;
}) {
    return (
        <Stack spacing={0.5} sx={{ mb: 2 }}>
            <Typography
                variant="body2"
                fontWeight={600}
                color="text.secondary"
                sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}
            >
                {label}
                {required && (
                    <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>
                        *
                    </Box>
                )}
            </Typography>
            {helperText && (
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.45 }}>
                    {helperText}
                </Typography>
            )}
            {children}
        </Stack>
    );
}

export function SettingsCheckboxField({
    label,
    description,
    checked,
    onChange,
}: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    const checkboxId = useId();

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.25 }}>
            <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'flex-start' }}>
                <Checkbox
                    id={checkboxId}
                    size="small"
                    checked={checked}
                    onChange={(event) => onChange(event.target.checked)}
                />
            </Box>
            <Box component="label" htmlFor={checkboxId} sx={{ flex: 1, minWidth: 0, cursor: 'pointer', pt: 0.25 }}>
                <Typography variant="body2" lineHeight={1.4}>
                    {label}
                </Typography>
                {description && (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', lineHeight: 1.45, mt: 0.25 }}
                    >
                        {description}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}

export function SettingsCheckboxGroup({ children }: { children: ReactNode }) {
    return <Stack sx={{ mb: 0.5 }}>{children}</Stack>;
}
