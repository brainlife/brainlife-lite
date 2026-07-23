import { brainlifeDataUserAgreement } from '@/assets/consents/brainlifeDataUserAgreement';
import EditFormSection from '@/components/EditForm/EditFormSection';
import EditMarkdown from '@/components/Markdown/EditMarkdown';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Box, Button, ButtonGroup, Menu, MenuItem, Stack, Typography } from '@mui/material';
import { ChevronDown, Trash2 } from 'lucide-react';
import { useState } from 'react';

function ProjectSettingsAgreements({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, addAgreement, updateAgreement, removeAgreement } = editForm;
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const menuOpen = Boolean(anchorEl);

    return (
        <EditFormSection
            title="Data Use Agreements"
            description="Users must accept these agreements before accessing project data. Add custom agreements or start from the Brainlife template. Markdown is supported."
        >
            {(draft.agreements || []).length === 0 && (
                <Typography color="warning.main" variant="body2">
                    No agreements
                </Typography>
            )}

            <Stack spacing={2}>
                {(draft.agreements || []).map((agreement, index) => (
                    <Box
                        key={agreement._id ?? `new-${index}`}
                        sx={{
                            p: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 1,
                        }}
                    >
                        <EditMarkdown
                            value={agreement.agreement || ''}
                            onChange={(update) => updateAgreement(index, { agreement: update })}
                            placeholder="Agreement text (markdown supported)"
                            minRows={6}
                            actions={
                                <Button
                                    size="small"
                                    color="error"
                                    onClick={() => removeAgreement(index)}
                                    startIcon={<Trash2 size={14} />}
                                >
                                    Remove
                                </Button>
                            }
                        />
                    </Box>
                ))}
            </Stack>

            <Box sx={{ my: 2 }}>
                <ButtonGroup size="small">
                    <Button onClick={() => addAgreement()}>Add new agreement</Button>
                    <Button size="small" onClick={(event) => setAnchorEl(event.currentTarget)}>
                        <ChevronDown size={16} />
                    </Button>
                </ButtonGroup>
                <Menu open={menuOpen} anchorEl={anchorEl} onClose={() => setAnchorEl(null)}>
                    <MenuItem
                        sx={{ fontSize: '14px' }}
                        onClick={() => {
                            addAgreement({ agreement: brainlifeDataUserAgreement });
                            setAnchorEl(null);
                        }}
                    >
                        Add Brainlife Data User Agreement - Template
                    </MenuItem>
                </Menu>
            </Box>
        </EditFormSection>
    );
}

export default ProjectSettingsAgreements;
