import { Box, Button, OutlinedInput, Tab, Tabs } from '@mui/material';
import React, { useState } from 'react';
import LoadingButton from '../LoadingButton';
import Markdown from './Markdown';

function EditMarkdown({
    onChange,
    value,
    disabled = false,
    isLoading = false,
    onSave,
    onCancel,
    actions = <></>,
}: {
    onChange: (update: string) => void;
    value: string;
    disabled?: boolean;
    isLoading?: boolean;
    onSave: () => void;
    onCancel: () => void;
    actions?: React.ReactNode;
}) {
    const [tabIndex, setTabIndex] = useState(0);

    return (
        <Box>
            <Box sx={{ display: 'flex', borderBottom: '1px solid lightgray', marginBottom: '-2px' }}>
                <Tabs value={tabIndex} onChange={(_, value) => setTabIndex(value)}>
                    <Tab label="Edit" />
                    <Tab label="Preview" />
                </Tabs>
                <Box style={{ display: 'flex', marginLeft: 'auto' }}>
                    <LoadingButton disabled={disabled} onClick={onSave} isLoading={isLoading} color="info">
                        Save
                    </LoadingButton>
                    <Button disabled={disabled} onClick={onCancel} color="error">
                        Cancel
                    </Button>
                    {actions}
                </Box>
            </Box>

            {tabIndex === 0 && (
                <OutlinedInput
                    sx={{ borderRadius: 0 }}
                    slotProps={{
                        input: {
                            sx: {
                                maxHeight: '60vh',
                                overflow: 'auto !important',
                            },
                        },
                    }}
                    onChange={(e) => onChange(e.target.value)}
                    value={value}
                    fullWidth
                    multiline={true}
                    minRows={4}
                    // endAdornment={
                    //     <>
                    //         <LoadingButton disabled={disabled} onClick={onSave} isLoading={isLoading} color="info">
                    //             Save
                    //         </LoadingButton>
                    //         <Button disabled={disabled} onClick={onCancel} color="error">
                    //             Cancel
                    //         </Button>
                    //     </>
                    // }
                />
            )}

            {tabIndex === 1 && (
                <Box minHeight="130px" maxHeight="60vh" overflow="auto" my={2}>
                    <Markdown markdown={value} />
                </Box>
            )}
        </Box>
    );
}

export default EditMarkdown;
