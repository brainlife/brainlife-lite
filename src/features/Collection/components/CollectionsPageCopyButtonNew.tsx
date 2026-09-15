import useCreateProject from '@/hooks/useCreateProject';
import { ICollection } from '@/models/Collection.model';
import { Box, Button, TextField } from '@mui/material';
import { useState } from 'react';

function CollectionsPageCopyButtonNew({
    collection,
    onClose,
    onCreateNewProject,
}: {
    collection: ICollection | undefined;
    onClose: () => void;
    onCreateNewProject: (projectId: string) => void;
}) {
    const { mutate, isPending } = useCreateProject();

    const [projectDetails, setProjectDetails] = useState({
        name: '',
        description: `Imported from ${collection?.path}`,
    });

    const handleSubmit = () => {
        mutate(
            {
                name: projectDetails.name || '',
                desc: projectDetails.description || '',
            },
            {
                onSuccess: (res) => {
                    onCreateNewProject(res._id);
                },
                onError: () => {},
            }
        );
    };

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 1 }}>
            <TextField
                label="Project name"
                size="small"
                fullWidth
                value={projectDetails.name}
                onChange={(e) =>
                    setProjectDetails({
                        ...projectDetails,
                        name: e.target.value,
                    })
                }
            />
            <TextField
                label="Project Description"
                size="small"
                fullWidth
                value={projectDetails.description}
                onChange={(e) =>
                    setProjectDetails({
                        ...projectDetails,
                        description: e.target.value,
                    })
                }
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2, gap: 1 }}>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    color="error"
                    size="small"
                    sx={{ width: '48%' }}
                    disableElevation
                >
                    Cancel
                </Button>
                <Button
                    variant="contained"
                    color="primary"
                    size="small"
                    disableElevation
                    sx={{ width: '48%' }}
                    disabled={isPending}
                    onClick={handleSubmit}
                >
                    {isPending ? 'Submitting...' : 'Submit'}
                </Button>
            </Box>
        </Box>
    );
}

export default CollectionsPageCopyButtonNew;
