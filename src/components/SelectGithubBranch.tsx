import { appQueries } from '@/hooks/appQueries';
import { CircularProgress, FormControl, ListSubheader, MenuItem, Select, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

const REPO_DEBOUNCE_MS = 500;

function SelectGithubBranch({
    onSelectGithubBranch,
    selectedGithubBranch,
    appRepo,
    hideLabel = false,
}: {
    onSelectGithubBranch: (githubBranch: string) => void;
    selectedGithubBranch: string;
    appRepo: string;
    hideLabel?: boolean;
}) {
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
        <FormControl size="small" sx={{ my: hideLabel ? 0 : 2, width: '100%' }} disabled={!hasRepo}>
            {!hideLabel && (
                <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                    Select Github Branch
                </Typography>
            )}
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
                <Select
                    fullWidth
                    value={selectedGithubBranch}
                    onChange={(event) => onSelectGithubBranch(event.target.value)}
                    size="medium"
                >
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
            )}
        </FormControl>
    );
}

export default SelectGithubBranch;
