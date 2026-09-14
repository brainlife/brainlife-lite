import { IApp } from '@/models/App.model';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import AppsPageListItem from './AppsPageListItem';

type AppsListViewProps = {
    apps: IApp[];
    filteredApps: IApp[];
    searchTerm: string;
    emptyMessage: string;
    description?: string;
};

function AppsPageListView({ apps, filteredApps, searchTerm, emptyMessage }: AppsListViewProps) {
    const visibleCount = searchTerm === '' ? apps.length : filteredApps.length;
    const isEmpty = visibleCount === 0;

    return (
        <Box component="section">
            {isEmpty && (
                <Typography color="section.apps" variant="body2" sx={{ py: 1 }}>
                    {searchTerm === '' ? emptyMessage : 'No apps found.'}
                </Typography>
            )}
            <Stack spacing={2}>
                {filteredApps.map((app) => (
                    <AppsPageListItem key={app._id} app={app} />
                ))}
            </Stack>
        </Box>
    );
}

export default AppsPageListView;
