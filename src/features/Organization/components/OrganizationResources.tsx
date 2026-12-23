import { useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Stack, Tooltip, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useQuery } from '@tanstack/react-query';
import PageSectionList from '@/ui/Layout/PageSectionList';
import PageSectionListItem from '@/ui/Layout/PageSectionListItem';
import NewResourceModal from '@/domains/resource/NewResourceModal';
import { resourceQueries } from '@/domains/resource/resourceQueries';

/**
 * The organization's resources, as the classic organization page's Resources tab listed them. Its administrators
 * can create a resource that belongs to the organization.
 */
function OrganizationResources({
    organizationId,
    organizationName,
    canCreate,
    userSub,
}: {
    organizationId: string;
    organizationName: string;
    canCreate: boolean;
    userSub: string | undefined;
}) {
    const [isNewResourceOpen, setIsNewResourceOpen] = useState(false);
    const { data: resources, isLoading, error } = useQuery(resourceQueries.byOrganization(organizationId));

    if (isLoading) return <CircularProgress size={24} />;
    if (error) return <Alert severity="error">There was an error loading this organization's resources.</Alert>;

    const sortedResources = [...(resources ?? [])].sort((left, right) =>
        left.name.localeCompare(right.name, undefined, { sensitivity: 'base' })
    );
    return (
        <>
            <PageSectionList
                title={`Resources (${sortedResources.length})`}
                description="Compute resources that belong to this organization."
                action={
                    canCreate ? (
                        <Button
                            size="small"
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setIsNewResourceOpen(true)}
                        >
                            New resource
                        </Button>
                    ) : null
                }
                isEmpty={sortedResources.length === 0}
                errorMessage="This organization has no resources yet."
            >
                {sortedResources.map((resource) => {
                    const healthy = resource.status === 'ok';
                    return (
                        <PageSectionListItem key={resource._id} to={`/resources/${resource._id}`}>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                                <Tooltip title={healthy ? 'Healthy' : `Status: ${resource.status ?? 'unknown'}`}>
                                    <Box
                                        sx={{
                                            width: 8,
                                            height: 8,
                                            borderRadius: '50%',
                                            flexShrink: 0,
                                            bgcolor: healthy ? 'success.main' : 'error.main',
                                        }}
                                    />
                                </Tooltip>
                                <Typography variant="subtitle2" noWrap>
                                    {resource.name}
                                </Typography>
                                {resource.active === false ? <Chip size="small" label="Inactive" /> : null}
                            </Stack>
                            {resource.config?.desc ? (
                                <Typography variant="body2" color="text.secondary" noWrap>
                                    {resource.config.desc}
                                </Typography>
                            ) : null}
                        </PageSectionListItem>
                    );
                })}
            </PageSectionList>
            {canCreate ? (
                <NewResourceModal
                    isOpen={isNewResourceOpen}
                    onClose={() => setIsNewResourceOpen(false)}
                    userSub={userSub}
                    organizationId={organizationId}
                    organizationName={organizationName}
                />
            ) : null}
        </>
    );
}

export default OrganizationResources;
