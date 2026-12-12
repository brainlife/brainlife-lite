import { appQueries } from '@/domains/app/appQueries';
import {
    Box,
    CircularProgress,
    FormControl,
    InputLabel,
    ListSubheader,
    MenuItem,
    Select,
    Typography,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useId, useState } from 'react';

const REPO_DEBOUNCE_MS = 500;

function SelectGithubBranch({
    onSelectGithubBranch,
    selectedGithubBranch,
    appRepo,
    label,
    size = 'small',
}: {
    onSelectGithubBranch: (githubBranch: string) => void;
    selectedGithubBranch: string;
    appRepo: string;
    label?: string;
    size?: 'small' | 'medium';
}) {
    const labelId = useId();
    const [debouncedAppRepo, setDebouncedAppRepo] = useState(appRepo);

    useEffect(() => {
        const timeout = setTimeout(() => setDebouncedAppRepo(appRepo), REPO_DEBOUNCE_MS);
        return () => clearTimeout(timeout);
    }, [appRepo]);

    const trimmedAppRepo = appRepo.trim();
    const trimmedDebouncedAppRepo = debouncedAppRepo.trim();
    const hasRepo = !!trimmedAppRepo;
    const debouncedHasRepo = !!trimmedDebouncedAppRepo;
    const isDebouncePending = trimmedAppRepo !== trimmedDebouncedAppRepo;

    const {
        data: branchesAndTags,
        isLoading,
        isError,
    } = useQuery(appQueries.githubBranchesAndTags(debouncedHasRepo ? trimmedDebouncedAppRepo : undefined));

    const showLoading = hasRepo && (isDebouncePending || isLoading);

    return (
        <Box sx={{ width: '100%' }}>
            {!hasRepo ? (
                <Select value="" disabled size="medium" displayEmpty fullWidth>
                    <MenuItem value="" disabled>
                        Enter a GitHub repository first
                    </MenuItem>
                </Select>
            ) : showLoading ? (
                <CircularProgress size={20} color="primary" />
            ) : isError ? (
                <Typography variant="body2" color="error">
                    There was an error getting branches and tags for this app
                </Typography>
            ) : branchesAndTags === null ? (
                <Typography variant="body2" color="warning.main">
                    No repository was found for this app
                </Typography>
            ) : (
                <FormControl fullWidth size={size}>
                    {label && <InputLabel id={labelId}>{label}</InputLabel>}
                    <Select
                        fullWidth
                        displayEmpty={!label}
                        labelId={label ? labelId : undefined}
                        label={label}
                        value={selectedGithubBranch}
                        onChange={(event) => onSelectGithubBranch(event.target.value)}
                        size={size}
                        renderValue={label ? undefined : (selected) => (selected ? String(selected) : 'Branch or tag')}
                        sx={{ color: !label && !selectedGithubBranch ? 'text.secondary' : 'text.primary' }}
                    >
                        {!selectedGithubBranch && (
                            <MenuItem value="" disabled sx={{ display: 'none' }}>
                                {label || 'Branch or tag'}
                            </MenuItem>
                        )}
                        <ListSubheader>Branches ({branchesAndTags?.branches.length || 0})</ListSubheader>
                        {(branchesAndTags?.branches || []).map((branch) => (
                            <MenuItem key={branch.name} value={branch.name}>
                                {branch.name}
                            </MenuItem>
                        ))}
                        <ListSubheader>Tags ({branchesAndTags?.tags.length || 0})</ListSubheader>
                        {(branchesAndTags?.tags || []).map((tag) => (
                            <MenuItem key={tag.name} value={tag.name}>
                                {tag.name}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            )}
        </Box>
    );
}

export default SelectGithubBranch;
