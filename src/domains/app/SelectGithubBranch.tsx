import { appQueries, IAppGithubBranchesAndTags } from '@/domains/app/appQueries';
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

function GithubBranchField({
    onSelectGithubBranch,
    selectedGithubBranch,
    branchesAndTags,
    showLoading,
    isError,
    label,
    labelId,
    size,
}: {
    onSelectGithubBranch: (githubBranch: string) => void;
    selectedGithubBranch: string;
    branchesAndTags: IAppGithubBranchesAndTags | null | undefined;
    showLoading: boolean;
    isError: boolean;
    label: string | undefined;
    labelId: string;
    size: 'small' | 'medium';
}) {
    if (showLoading) return <CircularProgress size={20} color="primary" />;
    if (isError) {
        return (
            <Typography variant="body2" color="error">
                There was an error getting branches and tags for this app
            </Typography>
        );
    }
    if (branchesAndTags === null) {
        return (
            <Typography variant="body2" color="warning.main">
                No repository was found for this app
            </Typography>
        );
    }

    return (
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
    );
}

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
            ) : (
                <GithubBranchField
                    onSelectGithubBranch={onSelectGithubBranch}
                    selectedGithubBranch={selectedGithubBranch}
                    branchesAndTags={branchesAndTags}
                    showLoading={showLoading}
                    isError={isError}
                    label={label}
                    labelId={labelId}
                    size={size}
                />
            )}
        </Box>
    );
}

export default SelectGithubBranch;
