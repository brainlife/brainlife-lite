import { Box, Button, Chip, Paper, Typography } from '@mui/material';
import { Edit } from 'lucide-react';
import { Link } from 'react-router-dom';
import { IPublication } from '@models/Publication.model';
import ProjectPublicationReleaseListItem from '@features/ProjectPublication/components/ProjectPublicationReleaseListItem';

function ProjectPublicationsListItem({ _id, name, desc = '', releases = [], removed, tags = [] }: IPublication) {
    return (
        <Paper
            elevation={0}
            variant="outlined"
            sx={{
                p: 3,
                mb: 2,
                bgcolor: removed ? 'action.hover' : 'background.paper',
                borderColor: 'divider',
            }}
        >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                <Typography
                    variant="h6"
                    component={Link}
                    to={`/publications/${_id}`}
                    sx={{
                        color: removed ? 'error.main' : 'primary.main',
                        fontWeight: 'bold',
                        textDecoration: 'none',
                        '&:hover': { textDecoration: 'underline' },
                    }}
                >
                    {removed && (
                        <Chip size="small" label="Removed" color="error" sx={{ mr: 1, verticalAlign: 'middle' }} />
                    )}
                    {name}
                </Typography>
                {!removed && (
                    <Button
                        component={Link}
                        to={`/publications/${_id}/edit`}
                        variant="outlined"
                        size="small"
                        startIcon={<Edit size={16} />}
                        sx={{ ml: 2, flexShrink: 0 }}
                    >
                        Edit Publication
                    </Button>
                )}
            </Box>

            {desc && (
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                    {desc}
                </Typography>
            )}

            {tags.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
                    {tags.map((tag) => (
                        <Chip key={tag} label={tag} size="small" variant="outlined" />
                    ))}
                </Box>
            )}

            <Box sx={{ mt: 2 }}>
                {releases.length === 0 ? (
                    <Typography variant="body2" color="warning.main">
                        No releases have been added yet
                    </Typography>
                ) : (
                    releases.map((release, index) => (
                        <ProjectPublicationReleaseListItem key={index} {...release} />
                    ))
                )}
            </Box>
        </Paper>
    );
}

export default ProjectPublicationsListItem;
