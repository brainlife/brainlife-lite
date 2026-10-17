import SelectGithubBranch from '@/components/SelectGithubBranch';
import { Box, InputAdornment, TextField, Typography } from '@mui/material';

function SelectGithubRepoBranch({
    repo,
    branch,
    onRepoChange,
    onBranchChange,
    placeholder,
    branchLabel,
    helperText,
    prefix = 'https://github.com/',
    size = 'medium',
    required = false,
    disabled = false,
    error = false,
}: {
    repo: string;
    branch: string;
    onRepoChange: (repo: string) => void;
    onBranchChange: (branch: string) => void;
    placeholder?: string;
    branchLabel?: string;
    helperText?: string;
    prefix?: string;
    size?: 'small' | 'medium';
    required?: boolean;
    disabled?: boolean;
    error?: boolean;
}) {
    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flexWrap: 'wrap', mt: 1 }}>
            <Box sx={{ flex: '1 1 280px', minWidth: 0 }}>
                <TextField
                    fullWidth
                    size={size}
                    label="Github Repository"
                    required={required}
                    disabled={disabled}
                    error={error}
                    helperText={helperText}
                    value={repo}
                    onChange={(event) => onRepoChange(event.target.value)}
                    placeholder={placeholder}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Typography color="grey.400" sx={{ userSelect: 'none' }}>
                                        {prefix}
                                    </Typography>
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            </Box>
            {!!repo.trim() && (
                <Box sx={{ flex: '1 1 220px', maxWidth: 280, minWidth: 200 }}>
                    <SelectGithubBranch
                        label={branchLabel}
                        size={size}
                        appRepo={repo}
                        selectedGithubBranch={branch}
                        onSelectGithubBranch={onBranchChange}
                    />
                </Box>
            )}
        </Box>
    );
}

export default SelectGithubRepoBranch;
