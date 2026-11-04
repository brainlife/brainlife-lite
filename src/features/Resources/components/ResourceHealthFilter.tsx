import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { AlertTriangle, CheckCircle2, HelpCircle, PauseCircle } from 'lucide-react';
import { ReactNode } from 'react';
import { ResourceStatusFilter } from '../hooks/useResourcesFilter';

const STATUS_OPTIONS: {
    value: ResourceStatusFilter;
    label: string;
    icon?: ReactNode;
    selectedColor?: string;
}[] = [
    { value: '', label: 'Any' },
    { value: 'healthy', label: 'Healthy', icon: <CheckCircle2 size={12} />, selectedColor: 'success.main' },
    { value: 'failed', label: 'Failed', icon: <AlertTriangle size={12} />, selectedColor: 'error.main' },
    { value: 'inactive', label: 'Inactive', icon: <PauseCircle size={12} />, selectedColor: 'text.secondary' },
    { value: 'unknown', label: 'Unknown', icon: <HelpCircle size={12} />, selectedColor: 'text.secondary' },
];

function ResourceHealthFilter({
    value,
    onChange,
}: {
    value: ResourceStatusFilter;
    onChange: (status: ResourceStatusFilter) => void;
}) {
    return (
        <ToggleButtonGroup
            exclusive
            size="small"
            value={value}
            onChange={(_, nextValue: ResourceStatusFilter | null) => {
                if (nextValue === null) return;
                onChange(nextValue);
            }}
            aria-label="Filter by status"
            sx={{
                flexWrap: 'wrap',
                '& .MuiToggleButton-root': {
                    textTransform: 'none',
                    px: 1.25,
                    py: 0.25,
                    fontSize: '0.75rem',
                    gap: 0.5,
                    borderColor: 'divider',
                    color: 'text.secondary',
                    '&.Mui-selected': {
                        bgcolor: 'action.selected',
                        fontWeight: 600,
                        '&:hover': { bgcolor: 'action.selected' },
                    },
                },
            }}
        >
            {STATUS_OPTIONS.map((option) => (
                <ToggleButton
                    key={option.value || 'any'}
                    value={option.value}
                    sx={option.selectedColor ? { '&.Mui-selected': { color: option.selectedColor } } : undefined}
                >
                    {option.icon}
                    {option.label}
                </ToggleButton>
            ))}
        </ToggleButtonGroup>
    );
}

export default ResourceHealthFilter;
