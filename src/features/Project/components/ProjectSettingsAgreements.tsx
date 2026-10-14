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
                <Box
                    sx={{
                        p: 2,
                        border: '1px dashed',
                        borderColor: '#d7dee8',
                        borderRadius: 2,
                        bgcolor: '#fafbfd',
                    }}
                >
                    <Typography variant="body2" sx={{ fontWeight: 600, color: '#1d2d42' }}>
                        No agreements yet
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'block', mt: 0.25, color: 'text.secondary' }}>
                        Add one agreement or start from the Brainlife template.
                    </Typography>
                </Box>
            )}

            <Stack spacing={1.5}>
                {(draft.agreements || []).map((agreement, index) => (
                    <Box
                        key={agreement._id ?? `new-${index}`}
                        sx={{
                            p: 1.5,
                            border: '1px solid',
                            borderColor: '#e3e8ef',
                            borderRadius: 2,
                            bgcolor: 'background.paper',
                            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                            <Typography variant="subtitle2" sx={{ fontSize: '0.8rem', color: '#1d2d42' }}>
                                Agreement {index + 1}
                            </Typography>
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
                    </Box>
                ))}
            </Stack>

            <Box sx={{ mt: 1.5, display: 'flex', justifyContent: 'flex-end' }}>
                <ButtonGroup size="small">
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
                        Add Brainlife Data User Agreement - Template
                    </MenuItem>
                </Menu>
            </Box>
        </EditFormSection>
    );
}

export default ProjectSettingsAgreements;
