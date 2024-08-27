import useGetAppGithubBranchesAndTagsByRepoName from '@/hooks/useGetAppGithubBranchesAndTagsByRepoName';
import { FormControl, Heading, Select, Spinner, Text } from '@chakra-ui/react';

function AddAppModalConfigureAppFormComponentsConfigsGithub({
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
        <FormControl my="4">
            <Heading color="primary.400" mb="2" size="xs">
                Select Github Branch
            </Heading>
            {isLoading ? (
                <Spinner color="primary" />
            ) : isError ? (
                <Text color="error" fontSize="sm">
                    There was an error getting branches and tags for this app
                </Text>
            ) : (
                <Select
                    value={selectedGithubBranch}
                    onChange={(event) => onSelectGithubBranch(event.target.value)}
                    size="sm"
                    borderRadius="sm"
                >
                    <optgroup>
                        {(branchesAndTags?.branches || []).map((branch) => (
                            <option value={branch.name}>{branch.name}</option>
                        ))}
                    </optgroup>
                </Select>
            )}
        </FormControl>
    );
}

export default AddAppModalConfigureAppFormComponentsConfigsGithub;
