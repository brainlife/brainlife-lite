import { EditFormCheckboxField } from '@/components/Layout/EditFormField';
import EditFormSection from '@/components/Layout/EditFormSection';
import PageSection from '@/components/Layout/PageSection';
import SelectGithubRepoBranch from '@/components/SelectGithubRepoBranch';
import { DatatypeFileDraft, DatatypeFileKind } from '@/features/Datatypes/DatatypeSettings.helpers';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import {
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    IconButton,
    Stack,
    TextField,
    ToggleButton,
    ToggleButtonGroup,
} from '@mui/material';
import { File, Folder, Trash2, XIcon } from 'lucide-react';

const ROW_HEIGHT = 32;
const KIND_BUTTON_WIDTH = 112;
// Toggle buttons overlap by 1px where their borders meet.
const KIND_TOGGLE_WIDTH = KIND_BUTTON_WIDTH * 2 - 1;

const compactFieldSx = {
    '& .MuiInputBase-root': { height: ROW_HEIGHT },
    '& .MuiInputLabel-root:not(.MuiInputLabel-shrink)': { transform: 'translate(14px, 5px) scale(1)' },
};

const kindToggleSx = {
    flexShrink: 0,
    width: KIND_TOGGLE_WIDTH,
    height: ROW_HEIGHT,
    '& .MuiToggleButton-root': {
        width: KIND_BUTTON_WIDTH,
        height: ROW_HEIGHT,
        px: 1,
        gap: 0.5,
        textTransform: 'none',
        fontWeight: 600,
        fontSize: 12,
        lineHeight: 1,
        '&.Mui-selected': {
            color: 'primary.main',
            bgcolor: 'action.selected',
        },
    },
} as const;

function DatatypeFileEntry({
    file,
    onChange,
    onRemove,
}: {
    file: DatatypeFileDraft;
    onChange: (updates: Partial<DatatypeFileDraft>) => void;
    onRemove: () => void;
}) {
    const isDirectory = file.kind === 'directory';

    return (
        <Box
            sx={{
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: '9px',
                bgcolor: 'background.paper',
                borderRadius: 1,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FormControlLabel
                    sx={{ ml: 0, mr: 0, width: KIND_TOGGLE_WIDTH, flexShrink: 0 }}
                    control={
                        <Checkbox
                            size="small"
                            checked={file.required}
                            onChange={(event) => onChange({ required: event.target.checked })}
                            sx={{ p: 0.5 }}
                        />
                    }
                    label="Required"
                    slotProps={{ typography: { variant: 'body2' } }}
                />
                <TextField
                    size="small"
                    label="Id"
                    required
                    value={file.id}
                    onChange={(event) => onChange({ id: event.target.value })}
                    placeholder="t1"
                    sx={{ ...compactFieldSx, flex: 1, minWidth: 0 }}
                />
                <IconButton
                    size="small"
                    aria-label="Remove file or directory"
                    onClick={onRemove}
                    sx={{ width: ROW_HEIGHT, height: ROW_HEIGHT, flexShrink: 0 }}
                >
                    <XIcon size={16} />
                </IconButton>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <ToggleButtonGroup
                    exclusive
                    size="small"
                    value={file.kind}
                    aria-label="File or directory"
                    onChange={(_, kind: DatatypeFileKind | null) => {
                        if (kind) onChange({ kind });
                    }}
                    sx={kindToggleSx}
                >
                    <ToggleButton value="file">
                        <File size={14} />
                        File
                    </ToggleButton>
                    <ToggleButton value="directory">
                        <Folder size={14} />
                        Directory
                    </ToggleButton>
                </ToggleButtonGroup>
                <TextField
                    size="small"
                    label={isDirectory ? 'Directory name' : 'Filename'}
                    value={file.name}
                    onChange={(event) => onChange({ name: event.target.value })}
                    placeholder={isDirectory ? 'surfaces' : 't1.nii.gz'}
                    sx={{ ...compactFieldSx, flex: 1, minWidth: 0 }}
                />
                <Box sx={{ width: ROW_HEIGHT, flexShrink: 0 }} />
            </Box>
            <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                    size="small"
                    multiline
                    minRows={2}
                    fullWidth
                    label="Description"
                    value={file.desc}
                    onChange={(event) => onChange({ desc: event.target.value })}
                    sx={{ flex: 1, minWidth: 0 }}
                />
                <Box sx={{ width: ROW_HEIGHT, flexShrink: 0 }} />
            </Box>
        </Box>
    );
}

function DatatypeSettingsDevelopment({ editForm }: { editForm: DatatypeEditApi }) {
    const { draft, updateDraft, addFile, updateFile, removeFile, addTag, updateTag, removeTag } = editForm;

    return (
        <>
            <EditFormSection
                title="Files and directories"
                description="Ids are used by apps and must not contain a period."
                showDivider={false}
            >
                {draft.files.map((file, index) => (
                    <DatatypeFileEntry
                        key={file._id ?? index}
                        file={file}
                        onChange={(updates) => updateFile(index, updates)}
                        onRemove={() => removeFile(index)}
                    />
                ))}
                <Box>
                    <Button size="small" variant="contained" onClick={addFile}>
                        Add file or directory
                    </Button>
                </Box>
            </EditFormSection>

            <EditFormSection
                title="Datatype tags"
                description="Official tags app developers should use for this datatype. Tag descriptions are markdown."
                showDivider={false}
            >
                {draft.datatype_tags.map((tag, index) => (
                    <Box
                        key={index}
                        sx={{
                            display: 'flex',
                            gap: 1,
                            alignItems: 'flex-start',
                            p: 2,
                            bgcolor: 'background.paper',
                            borderRadius: 1,
                        }}
                    >
                        <Stack spacing={1.5} sx={{ flex: 1, minWidth: 0 }}>
                            <TextField
                                fullWidth
                                size="small"
                                label="Tag"
                                value={tag.datatype_tag}
                                onChange={(event) => updateTag(index, { datatype_tag: event.target.value })}
                            />
                            <TextField
                                fullWidth
                                size="small"
                                multiline
                                minRows={2}
                                label="Description"
                                value={tag.desc}
                                onChange={(event) => updateTag(index, { desc: event.target.value })}
                            />
                        </Stack>
                        <IconButton aria-label="remove tag" onClick={() => removeTag(index)}>
                            <Trash2 size={16} />
                        </IconButton>
                    </Box>
                ))}
                <Box>
                    <Button size="small" variant="contained" onClick={addTag}>
                        Add Datatype Tag
                    </Button>
                </Box>
            </EditFormSection>

            <EditFormSection
                title="Validator"
                description="Required to let users upload this datatype through the UI. The repository must start with brainlife/validator-."
                showDivider={false}
            >
                <PageSection>
                    <SelectGithubRepoBranch
                        repo={draft.validator}
                        branch={draft.validator_branch}
                        onRepoChange={(validator) => updateDraft({ validator: validator.trim() })}
                        onBranchChange={(validator_branch) => updateDraft({ validator_branch })}
                        placeholder="brainlife/validator-neuro-anat-t1w"
                        branchLabel="Branch or tag"
                        size="small"
                    />
                </PageSection>
            </EditFormSection>

            <EditFormSection
                title="Jupyter notebooks"
                description="When enabled, output of this datatype is available for analysis in Jupyter notebooks. Each data object is limited to 64MB."
                showDivider={false}
            >
                <PageSection>
                    <EditFormCheckboxField
                        label="Supported by Jupyter notebooks"
                        checked={draft.groupAnalysis}
                        onChange={(groupAnalysis) => updateDraft({ groupAnalysis })}
                    />
                </PageSection>
            </EditFormSection>
        </>
    );
}

export default DatatypeSettingsDevelopment;
