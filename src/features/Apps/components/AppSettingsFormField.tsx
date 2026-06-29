import { Box, Checkbox, Divider, Stack, Typography } from '@mui/material';
import { ReactNode, useId } from 'react';

export const SETTINGS_FORM_MAX_WIDTH = 900;

export type AppSettingsFieldProps = {
    label: string;
    required?: boolean;
    helperText?: string;
    dense?: boolean;
    showDivider?: boolean;
    disabled?: boolean;
    children: ReactNode;
};

export const disabledInputSx = {
    '& .MuiOutlinedInput-root.Mui-disabled': {
        bgcolor: 'action.disabledBackground',
    },
    '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline': {
        borderColor: 'action.disabled',
    },
};

export function AppSettingsFormField({
    label,
    required = false,
    helperText,
    dense = false,
    disabled = false,
    children,
}: AppSettingsFieldProps) {
    return (
        <Stack spacing={0.5} sx={{ mb: dense ? 1 : 2 }}>
            <Typography
                variant={dense ? 'caption' : 'body2'}
                fontWeight={600}
                color={disabled ? 'text.disabled' : 'text.secondary'}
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

export function AppSettingsField({
    label,
    required = false,
    helperText,
    showDivider = true,
    children,
}: AppSettingsFieldProps) {
    return (
        <Box>
            <Stack spacing={1.25} sx={{ pt: 2.5, pb: 2.5 }}>
                <Typography
                    variant="h6"
                    fontWeight={600}
                    sx={{ fontSize: '1.125rem', lineHeight: 1.3, color: 'text.primary' }}
                >
                    {label}
                    {required && (
                        <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>
                            *
                        </Box>
                    )}
                </Typography>
                {helperText && (
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5, maxWidth: 560 }}>
                        {helperText}
                    </Typography>
                )}
                <Box>{children}</Box>
            </Stack>
            {showDivider && <Divider />}
        </Box>
    );
}

export function AppSettingsCheckboxField({
    label,
    description,
    checked,
    onChange,
    disabled = false,
}: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    disabled?: boolean;
}) {
    const checkboxId = useId();

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 1.25 }}>
            <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'flex-start' }}>
                <Checkbox
                    id={checkboxId}
                    size="small"
                    checked={checked}
                    disabled={disabled}
                    onChange={(event) => onChange(event.target.checked)}
                />
            </Box>
            <Box
                component="label"
                htmlFor={checkboxId}
                sx={{
                    flex: 1,
                    minWidth: 0,
                    cursor: disabled ? 'default' : 'pointer',
                    pt: 0.25,
                    opacity: disabled ? 0.5 : 1,
                }}
            >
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
