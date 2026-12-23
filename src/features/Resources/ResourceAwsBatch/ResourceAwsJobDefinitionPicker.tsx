import { resourceQueries } from '@/domains/resource/resourceQueries';
import { Box, Button, List, ListItemButton, ListItemText, Stack, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useState } from 'react';

// Job definition name with a Browse button, as in the classic editor (resourceedit.vue "Job Definition"). Browse asks
// amaretti for the ACTIVE job definitions in the resource's saved region; picking one fills in its name.
function ResourceAwsJobDefinitionPicker({
    resourceId,
    inputId,
    jobDefinitionName,
    onJobDefinitionNameChange,
}: {
    resourceId: string;
    inputId: string;
    jobDefinitionName: string;
    onJobDefinitionNameChange: (jobDefinitionName: string) => void;
}) {
    const [isBrowsing, setIsBrowsing] = useState(false);
    const jobDefinitions = useQuery({ ...resourceQueries.batchJobDefinitions(resourceId), enabled: isBrowsing });

    const handleBrowseClick = () => {
        if (isBrowsing) {
            void jobDefinitions.refetch();
            return;
        }
        setIsBrowsing(true);
    };

    const handleJobDefinitionPick = (name: string) => {
        onJobDefinitionNameChange(name);
        setIsBrowsing(false);
    };

    let errorMessage = 'Failed to load job definitions';
    if (isAxiosError<{ message?: string }>(jobDefinitions.error) && jobDefinitions.error.response?.data?.message) {
        errorMessage = jobDefinitions.error.response.data.message;
    }

    return (
        <Stack spacing={1}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
                <TextField
                    id={inputId}
                    fullWidth
                    value={jobDefinitionName}
                    onChange={(event) => onJobDefinitionNameChange(event.target.value.trim())}
                    placeholder="brainlife-basic"
                    helperText="AWS Batch job definition name (must exist in the region)."
                />
                <Button
                    variant="outlined"
                    onClick={handleBrowseClick}
                    loading={isBrowsing && jobDefinitions.isFetching}
                    sx={{ flexShrink: 0, mt: 1 }}
                >
                    Browse
                </Button>
            </Stack>
            {isBrowsing && jobDefinitions.isError && (
                <Typography variant="body2" color="error">
                    {errorMessage}
                </Typography>
            )}
            {isBrowsing && jobDefinitions.isSuccess && jobDefinitions.data.length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    No active job definitions found in this region.
                </Typography>
            )}
            {isBrowsing && jobDefinitions.isSuccess && jobDefinitions.data.length > 0 && (
                <Box sx={{ maxHeight: 200, overflowY: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                    <List dense disablePadding aria-label="Job definitions">
                        {jobDefinitions.data.map((jobDefinition) => (
                            <ListItemButton
                                key={jobDefinition.arn}
                                onClick={() => handleJobDefinitionPick(jobDefinition.name)}
                            >
                                <ListItemText
                                    primary={jobDefinition.name}
                                    secondary={`revision ${jobDefinition.revision}`}
                                />
                            </ListItemButton>
                        ))}
                    </List>
                </Box>
            )}
        </Stack>
    );
}

export default ResourceAwsJobDefinitionPicker;
