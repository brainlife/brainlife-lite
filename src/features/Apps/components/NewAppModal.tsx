import { serializeEditDraft, validateEditDraft } from '@/features/Apps/AppSettings.helpers';
import useAppEditForm from '@/features/Apps/hooks/useAppEditForm';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import useCreateApp from '@/hooks/useCreateApp';
import { Box, Dialog, DialogContent, DialogTitle, IconButton, Slide, Typography } from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { useQuery } from '@tanstack/react-query';
import { XIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { forwardRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppSettingsContent from './AppSettingsContent';
import { AppSettingsSection } from './AppSettingsNav';
import AppSettingsLoadingSkeleton from './AppSettingsLoadingSkeleton';

const Transition = forwardRef(function Transition(
    props: TransitionProps & {
        children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

function NewAppModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const editForm = useAppEditForm(undefined, { isNew: true });
    const { data: datatypesMap, isLoading } = useQuery(datatypeQueries.datatypeMap());
    const { mutate: createApp, isPending: isSubmitting } = useCreateApp();
    const [activeSection, setActiveSection] = useState<AppSettingsSection>('details');

    const handleSubmit = useCallback(() => {
        if (!editForm) return;
        const map = datatypesMap || new Map();
        const validation = validateEditDraft(editForm.draft, map);
        if (!validation.ok) {
            enqueueSnackbar({ variant: 'error', message: validation.error });
            return;
        }

        const payload = serializeEditDraft(editForm.draft);
        createApp(payload, {
            onSuccess: (createdApp) => {
                enqueueSnackbar({ variant: 'success', message: 'App created successfully' });
                onClose();
                navigate(`/apps/${createdApp._id}`);
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error creating this app' });
            },
        });
    }, [createApp, datatypesMap, editForm, enqueueSnackbar, navigate, onClose]);

    if (isLoading || !editForm) {
        return isOpen ? <AppSettingsLoadingSkeleton section="details" /> : null;
    }

    return (
        <Dialog open={isOpen} onClose={onClose} fullScreen slots={{ transition: Transition }}>
            {isOpen && (
                <>
                    <DialogTitle sx={{ padding: '1rem 4rem 0.5rem 4rem' }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography variant="h6" color="primary">
                                    New App
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                                    Register a new app on brainlife.
                                </Typography>
                            </Box>
                            <IconButton onClick={onClose} color="error" size="small" sx={{ ml: 2 }}>
                                <XIcon size={20} />
                            </IconButton>
                        </Box>
                    </DialogTitle>

                    <DialogContent sx={{ padding: '1rem 4rem 2rem', flex: 1 }}>
                        <AppSettingsContent
                            editForm={editForm}
                            activeSection={activeSection}
                            onSectionChange={setActiveSection}
                            onCancel={onClose}
                            onSubmit={handleSubmit}
                            isSubmitting={isSubmitting}
                            submitLabel="Create App"
                        />
                    </DialogContent>
                </>
            )}
        </Dialog>
    );
}

export default NewAppModal;
