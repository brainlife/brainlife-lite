import { Box, Checkbox, Divider, Stack, Typography } from '@mui/material';
import { ReactNode, useId } from 'react';

export const EDIT_FORM_MAX_WIDTH = 900;

export type EditFormFieldProps = {
    label: string;
    required?: boolean;
    helperText?: string;
    dense?: boolean;
    showDivider?: boolean;
    disabled?: boolean;
    children: ReactNode;
};

export const editFormDisabledInputSx = {
    '& .MuiOutlinedInput-root.Mui-disabled': {
        bgcolor: 'action.disabledBackground',
    },
    '& .MuiOutlinedInput-root.Mui-disabled .MuiOutlinedInput-notchedOutline': {
        borderColor: 'action.disabled',
    },
};

export function EditFormField({
    label,
    required = false,
    helperText,
    dense = false,
    showDivider = false,
    disabled = false,
    children,
}: EditFormFieldProps) {
    return (
        <Box sx={{ mb: dense ? 1 : 4, py: dense ? 0.5 : 1 }}>
            <Stack spacing={dense ? 0.5 : 1.25}>
                <Typography
                    variant={dense ? 'caption' : 'h6'}
                    fontWeight={600}
                    color={disabled ? 'text.disabled' : 'text.primary'}
                    sx={{
                        lineHeight: dense ? undefined : 'normal',
                        ...(dense && { textTransform: 'uppercase', letterSpacing: 0.4 }),
                    }}
                >
                    {label}
                    {required && (
                        <Box component="span" sx={{ color: 'error.main', ml: 0.25 }}>
                            *
                        </Box>
                    )}
                </Typography>
                {helperText && (
                    <Typography
                        variant={dense ? 'caption' : 'body2'}
                        color="text.secondary"
                        sx={{ lineHeight: dense ? 1.45 : 'normal' }}
                    >
                        {helperText}
                    </Typography>
                )}
                {showDivider && <Divider />}
                {dense ? children : <Box>{children}</Box>}
            </Stack>
        </Box>
    );
}

export function EditFormCheckboxField({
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
