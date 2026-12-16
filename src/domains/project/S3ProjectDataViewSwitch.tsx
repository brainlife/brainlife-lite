import { IProject } from '@/domains/project/Project.model';
import { usesS3Storage } from '@/domains/project/Project.helpers';
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Database, FolderOpen } from 'lucide-react';
import { matchPath, useLocation, useNavigate } from 'react-router-dom';

interface Props {
    project?: IProject | null;
}

export default function S3ProjectDataViewSwitch({ project }: Props) {
    const { pathname } = useLocation();
    const navigate = useNavigate();

    if (!project || project.type !== 'raw' || !usesS3Storage(project)) return null;

    const value = matchPath('/projects/:projectId/data-s3', pathname) ? 'files' : 'project-data';

    return (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', my: 2 }}>
            <ToggleButtonGroup
                exclusive
                size="small"
                value={value}
                onChange={(_event, nextValue: 'files' | 'project-data' | null) => {
                    if (!nextValue) return;
                    navigate(`/projects/${project._id}/${nextValue === 'files' ? 'data-s3' : 'data'}`);
                }}
                aria-label="Data view"
            >
                <ToggleButton value="files" aria-label="Files">
                    <FolderOpen size={16} style={{ marginRight: 6 }} />
                    Files
                </ToggleButton>
                <ToggleButton value="project-data" aria-label="Project Data">
                    <Database size={16} style={{ marginRight: 6 }} />
                    Project Data
                </ToggleButton>
            </ToggleButtonGroup>
        </Box>
    );
}
