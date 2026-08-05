import { Box, Checkbox, Stack, Typography } from '@mui/material';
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
        <Box
            sx={{
                py: dense ? 0.45 : 0.75,
                borderBottom: showDivider ? '1px solid' : 0,
                borderColor: 'divider',
                '&:last-of-type': {
                    borderBottom: 0,
                },
            }}
        >
            <Stack spacing={dense ? 0.5 : 0.875}>
                <Typography
                    variant={dense ? 'caption' : 'subtitle2'}
                    fontWeight={dense ? 600 : 650}
                    color={disabled ? 'text.disabled' : 'text.primary'}
                    sx={{
                        lineHeight: dense ? 1.2 : 1.25,
                        ...(dense && { textTransform: 'uppercase', letterSpacing: 0.4, fontSize: '0.72rem' }),
                        ...(!dense && { fontSize: '0.84rem', letterSpacing: '0.01em' }),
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
                        sx={{ lineHeight: 1.45, fontSize: dense ? '0.72rem' : '0.73rem', maxWidth: '72ch' }}
                    >
                        {helperText}
                    </Typography>
                )}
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
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 0.75 }}>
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
                <Typography variant="body2" sx={{ fontSize: '0.8rem', fontWeight: 500, lineHeight: 1.4 }}>
                    {label}
                </Typography>
                {description && (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', lineHeight: 1.45, mt: 0.25, fontSize: '0.72rem', maxWidth: '72ch' }}
                    >
                        {description}
                    </Typography>
                )}
            </Box>
        </Box>
    );
}
