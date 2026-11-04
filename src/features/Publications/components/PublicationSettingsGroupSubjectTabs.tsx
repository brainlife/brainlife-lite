import ConfirmationDialog from '@/components/ConfirmationDialog';
import Tabs from '@/components/Tabs';
import { Box, Button, IconButton } from '@mui/material';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

function subjectLabel(label: string | undefined, subjectIndex: number) {
    return label || `Subject ${subjectIndex + 1}`;
}

function PublicationSettingsGroupSubjectTabs({
    subjects,
    selectedSubjectIndex,
    onSelectSubject,
    onAddSubject,
    onRemoveSubject,
}: {
    subjects: Array<{ label?: string }>;
    selectedSubjectIndex: number;
    onSelectSubject: (subjectIndex: number) => void;
    onAddSubject: () => void;
    onRemoveSubject: (subjectIndex: number) => void;
}) {
    const [subjectIndexPendingRemoval, setSubjectIndexPendingRemoval] = useState<number | null>(null);
    const subjectPendingRemoval =
        subjectIndexPendingRemoval === null ? undefined : subjects[subjectIndexPendingRemoval];

    const handleRemoveSubject = (confirmed: boolean) => {
        const subjectIndex = subjectIndexPendingRemoval;
        setSubjectIndexPendingRemoval(null);
        if (!confirmed || subjectIndex === null) return;
        onRemoveSubject(subjectIndex);
    };

    return (
        <>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: subjects.length > 0 ? 'minmax(0, 1fr) auto' : 'auto',
                    alignItems: 'center',
                    columnGap: 1,
                    width: '100%',
                    minWidth: 0,
                    contain: 'inline-size',
                    mb: 2,
                }}
            >
                {subjects.length > 0 && (
                    <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                        <Tabs
                            scrollable
                            value={selectedSubjectIndex}
                            onChange={onSelectSubject}
                            tabs={subjects.map((subject, subjectIndex) => {
                                const label = subjectLabel(subject.label, subjectIndex);
                                return {
                                    value: subjectIndex,
                                    label: (
                                        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 1 }}>
                                            <Box
                                                component="span"
                                                sx={{
                                                    display: 'inline-grid',
                                                    placeItems: 'center',
                                                    width: 20,
                                                    height: 20,
                                                    borderRadius: '5px',
                                                    bgcolor: 'surfaceMuted',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 800,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {subjectIndex + 1}
                                            </Box>
                                            {label}
                                        </Box>
                                    ),
                                    actions: (
                                        <IconButton
                                            type="button"
                                            size="small"
                                            aria-label={`Remove ${label}`}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                setSubjectIndexPendingRemoval(subjectIndex);
                                            }}
                                            sx={{ color: 'error.main', mr: 1 }}
                                        >
                                            <Trash2 size={14} />
                                        </IconButton>
                                    ),
                                };
                            })}
                        />
                    </Box>
                )}
                <Box>
                    <Button
                        size="small"
                        variant="contained"
                        startIcon={<Plus size={16} />}
                        onClick={onAddSubject}
                        sx={{ minHeight: 32 }}
                    >
                        Add subject
                    </Button>
                </Box>
            </Box>
            {subjectIndexPendingRemoval !== null && (
                <ConfirmationDialog
                    title={`Remove ${subjectLabel(subjectPendingRemoval?.label, subjectIndexPendingRemoval)}?`}
                    isOpen
                    modalContent="This removes the subject and its selected files. The deletion is not permanent until you save group changes."
                    okButtonText="Remove subject"
                    onClose={handleRemoveSubject}
                />
            )}
        </>
    );
}

export default PublicationSettingsGroupSubjectTabs;
