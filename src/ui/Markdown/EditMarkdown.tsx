import { Box, Button, OutlinedInput, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import Markdown from './Markdown';

function EditMarkdown({
    onChange,
    value,
    disabled = false,
    isLoading = false,
    onSave,
    onCancel,
    actions,
    placeholder,
    minRows = 4,
}: {
    onChange: (update: string) => void;
    value: string;
    disabled?: boolean;
    isLoading?: boolean;
    onSave?: () => void;
    onCancel?: () => void;
    actions?: React.ReactNode;
    placeholder?: string;
    minRows?: number;
}) {
    const [tabIndex, setTabIndex] = useState(0);
    const showToolbarActions = !!onSave || !!onCancel || !!actions;

    return (
        <Box>
            <Box sx={{ display: 'flex', mb: '-1px' }}>
                <Tabs value={tabIndex} onChange={(_, nextTab: number) => setTabIndex(nextTab)}>
                    <Tab label="Edit" />
                    <Tab label="Preview" />
                </Tabs>
                {showToolbarActions && (
                    <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto', gap: 0.5 }}>
                        {onSave && (
                            <Button disabled={disabled} onClick={onSave} loading={isLoading} color="info">
                                Save
                            </Button>
                        )}
                        {onCancel && (
                            <Button disabled={disabled} onClick={onCancel} color="error">
                                Cancel
                            </Button>
                        )}
                        {actions}
                    </Box>
                )}
            </Box>

            {tabIndex === 0 && (
                <OutlinedInput
                    sx={{ borderRadius: 0, backgroundColor: 'surfaceMuted', borderColor: 'transparent' }}
                    slotProps={{
                        input: {
                            sx: {
                                maxHeight: '60vh',
                                overflow: 'auto !important',
                            },
                        },
                    }}
                    onChange={(event) => onChange(event.target.value)}
                    value={value}
                    fullWidth
                    multiline
                    minRows={minRows}
                    placeholder={placeholder}
                    disabled={disabled}
                />
            )}

            {tabIndex === 1 && (
                <Box minHeight="130px" maxHeight="60vh" overflow="auto" my={2} px={1}>
                    {value.trim() ? (
                        <Markdown markdown={value} />
                    ) : (
                        <Box sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>Nothing to preview</Box>
                    )}
                </Box>
            )}
        </Box>
    );
}

export default EditMarkdown;
