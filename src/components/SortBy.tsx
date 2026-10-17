import { Button, ButtonProps, Menu, MenuItem } from '@mui/material';
import { Check, ChevronDown } from 'lucide-react';
import { ReactNode, useState } from 'react';

export type SortByOption<Value extends string> = {
    value: Value;
    label: string;
    icon?: ReactNode;
};

type SortByProps<Value extends string> = {
    value: Value;
    options: SortByOption<Value>[];
    onChange: (value: Value) => void;
} & Omit<ButtonProps, 'onChange' | 'value'>;

function SortBy<Value extends string>({
    value,
    options,
    onChange,
    sx,
    onClick,
    children,
    ...buttonProps
}: SortByProps<Value>) {
    const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
    const selectedOption = options.find((option) => option.value === value) ?? options[0];

    return (
        <>
            <Button
                size="large"
                variant="outlined"
                color="inherit"
                disableElevation
                startIcon={selectedOption?.icon}
                endIcon={<ChevronDown size={14} />}
                sx={[
                    {
                        flexShrink: 0,
                        textTransform: 'none',
                        color: 'text.secondary',
                        borderColor: 'divider',
                        fontWeight: 500,
                        height: '55px',
                        px: 1.5,
                    },
                    ...(Array.isArray(sx) ? sx : [sx]),
                ]}
                {...buttonProps}
                aria-haspopup="menu"
                aria-expanded={anchorEl ? 'true' : undefined}
                onClick={(event) => {
                    setAnchorEl(event.currentTarget);
                    onClick?.(event);
                }}
            >
                {children ?? selectedOption?.label}
            </Button>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                {options.map((option) => {
                    const isSelected = option.value === value;
                    return (
                        <MenuItem
                            key={option.value}
                            selected={isSelected}
                            onClick={() => {
                                onChange(option.value);
                                setAnchorEl(null);
                            }}
                            sx={{ gap: 1, minWidth: 160, fontSize: '0.875rem' }}
                        >
                            {option.icon}
                            {option.label}
                            {isSelected && <Check size={14} style={{ marginLeft: 'auto' }} />}
                        </MenuItem>
                    );
                })}
            </Menu>
        </>
    );
}

export default SortBy;
