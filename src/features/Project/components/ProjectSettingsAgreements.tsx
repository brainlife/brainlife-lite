import { brainlifeDataUserAgreement } from '@/assets/consents/brainlifeDataUserAgreement';
import EditFormSection from '@/components/Layout/EditFormSection';
import EditMarkdown from '@/components/Markdown/EditMarkdown';
import { ProjectEditFormApi } from '@/features/Project/hooks/useProjectEdit';
import { Box, Button, ButtonGroup, Menu, MenuItem, Paper, Typography } from '@mui/material';
import { ChevronDown, Trash2 } from 'lucide-react';
import { useState } from 'react';

function ProjectSettingsAgreements({ editForm }: { editForm: ProjectEditFormApi }) {
    const { draft, addAgreement, updateAgreement, removeAgreement } = editForm;
    const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
    const menuOpen = Boolean(anchorEl);

    return (
        <EditFormSection
            title="Data Use Agreements"
            description="Users must accept these agreements before accessing project data. Add custom agreements or start from the brainlife.io template. Markdown is supported."
            showDivider={false}
        >
            {(draft.agreements || []).length === 0 && (
                <Typography variant="body2" color="text.secondary">
                    No agreements yet. Add one agreement or start from the brainlife.io template.
                </Typography>
            )}

            {(draft.agreements || []).map((agreement, index) => (
                <Paper key={agreement._id ?? `new-${index}`} elevation={0} sx={{ p: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="subtitle2">Agreement {index + 1}</Typography>
                        <Button
                            size="small"
                            color="error"
                            onClick={() => removeAgreement(index)}
                            startIcon={<Trash2 size={14} />}
                        >
                            Remove
                        </Button>
                    </Box>
                    <EditMarkdown
                        value={agreement.agreement || ''}
                        onChange={(update) => updateAgreement(index, { agreement: update })}
                        placeholder="Agreement text (markdown supported)"
                        minRows={6}
                    />
                </Paper>
            ))}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <ButtonGroup variant="contained" size="small">
                    <Button onClick={() => addAgreement()}>Add new agreement</Button>
                    <Button size="small" onClick={(event) => setAnchorEl(event.currentTarget)}>
                        <ChevronDown size={16} />
                    </Button>
                </ButtonGroup>
                <Menu
                    open={menuOpen}
                    anchorEl={anchorEl}
                    onClose={() => setAnchorEl(null)}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                >
                    <MenuItem
                        sx={{ fontSize: '14px' }}
                        onClick={() => {
                            addAgreement({ agreement: brainlifeDataUserAgreement });
                            setAnchorEl(null);
                        }}
                    >
                        Add brainlife.io Data User Agreement - Template
                    </MenuItem>
                </Menu>
            </Box>
        </EditFormSection>
    );
}

export default ProjectSettingsAgreements;
