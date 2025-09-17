import useGetAppGithubBranchesAndTagsByRepoName from '@/hooks/useGetAppGithubBranchesAndTagsByRepoName';
import { CircularProgress, FormControl, ListSubheader, MenuItem, Select, Typography } from '@mui/material';

function AddAppModalConfigureAppFormComponentsConfigsGithubMui({
    onSelectGithubBranch,
    selectedGithubBranch,
    appRepo,
}: {
    onSelectGithubBranch: (githubBranch: string) => void;
    selectedGithubBranch: string;
    appRepo: string;
}) {
    const { data: branchesAndTags, isLoading, isError } = useGetAppGithubBranchesAndTagsByRepoName(appRepo);

    return (
        <FormControl size="small" sx={{ my: 2, width: '100%' }}>
            <Typography variant="subtitle2" color="primary" sx={{ mb: 1 }}>
                Select Github Branch
            </Typography>
            {isLoading ? (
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
                    value={selectedGithubBranch}
                    onChange={(event) => onSelectGithubBranch(event.target.value)}
                    size="small"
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

export default AddAppModalConfigureAppFormComponentsConfigsGithubMui;
