import AppRoutesStyles from '@/AppRoutes.styles';
import Breadcrumbs from '@/components/Breadcrumbs';
import { validateAndSerializeEditDraft } from '@/features/Apps/appEditHelpers';
import useAppEditForm from '@/features/Apps/hooks/useAppEditForm';
import useGetDatatypesMap from '@/hooks/useGetDatatypesMap';
import { appQueries } from '@/hooks/appQueries';
import useUpdateAppById from '@/hooks/useUpdateAppById';
import { Box, Button, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from 'notistack';
import { useCallback, useMemo } from 'react';
import { Link as RouterLink, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AppSettingsConfigurations from './components/AppSettingsConfigurations';
import AppSettingsDetails from './components/AppSettingsDetails';
import AppSettingsFooter from './components/AppSettingsFooter';
import AppSettingsInputs from './components/AppSettingsInputs';
import AppSettingsLoadingSkeleton from './components/AppSettingsLoadingSkeleton';
import AppSettingsNav, { AppSettingsSection } from './components/AppSettingsNav';
import AppSettingsOutputs from './components/AppSettingsOutputs';

const appSettingsPaddingSx = { pt: 2, px: { xs: 1, md: 2, lg: 5, xl: 8 }, pb: 6 };

const VALID_SECTIONS: AppSettingsSection[] = ['details', 'configurations', 'inputs', 'outputs'];

function AppSettings() {
    const { appId } = useParams<{ appId: string }>();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const { data: app, isLoading, isError } = useQuery(appQueries.editDetail(appId));
    const { data: datatypesMap } = useGetDatatypesMap();
    const editForm = useAppEditForm(app ?? undefined);
    const { mutate: updateApp, isPending: isSubmitting } = useUpdateAppById();

    const activeSection = useMemo(() => {
        const section = searchParams.get('section');
        if (section && VALID_SECTIONS.includes(section as AppSettingsSection)) {
            return section as AppSettingsSection;
        }
        return 'details';
    }, [searchParams]);

    const handleSectionChange = useCallback(
        (section: AppSettingsSection) => {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (section === 'details') {
                        next.delete('section');
                    } else {
                        next.set('section', section);
                    }
                    return next;
                },
                { replace: true }
            );
        },
        [setSearchParams]
    );

    const handleCancel = useCallback(() => {
        navigate(-1);
    }, [navigate]);

    const handleSubmit = useCallback(() => {
        if (!editForm) return;
        const map = datatypesMap || new Map();
        const result = validateAndSerializeEditDraft(editForm.draft, map);
        if (!result.ok) {
            enqueueSnackbar({ variant: 'error', message: result.error });
            return;
        }

        updateApp(result.payload, {
            onSuccess: () => {
                enqueueSnackbar({ variant: 'success', message: 'App updated successfully' });
                navigate(`/apps/${result.payload._id}`);
            },
            onError: () => {
                enqueueSnackbar({ variant: 'error', message: 'There was an error updating this app' });
            },
        });
    }, [datatypesMap, editForm, enqueueSnackbar, navigate, updateApp]);

    if (isError) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={appSettingsPaddingSx}>
                <Typography color="error" variant="body2">
                    There was an error loading this app.
                </Typography>
                <Button component={RouterLink} to="/apps" size="small" sx={{ mt: 1 }}>
                    Back to Apps
                </Button>
            </Box>
        );
    }

    if (isLoading || !app || !editForm) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={appSettingsPaddingSx}>
                <AppSettingsLoadingSkeleton section={activeSection} />
            </Box>
        );
    }

    if (!app._canedit) {
        return (
            <Box margin={AppRoutesStyles.margin} sx={appSettingsPaddingSx}>
                <Breadcrumbs
                    breadcrumbs={[
                        { name: 'Apps', path: '/apps' },
                        { name: app.name, path: `/apps/${app._id}` },
                        { name: 'Settings' },
                    ]}
                    sx={{ mb: 2 }}
                />
                <Typography color="error" variant="body2">
                    You do not have permission to edit this app.
                </Typography>
                <Button component={RouterLink} to={`/apps/${app._id}`} size="small" sx={{ mt: 1 }}>
                    Back to App
                </Button>
            </Box>
        );
    }

    return (
        <Box margin={AppRoutesStyles.margin} sx={appSettingsPaddingSx}>
            <Breadcrumbs
                breadcrumbs={[
                    { name: 'Apps', path: '/apps' },
                    { name: app.name, path: `/apps/${app._id}` },
                    { name: 'Edit' },
                ]}
                sx={{ mb: 2 }}
            />
            <Typography variant="h6" color="primary" sx={{ mb: 3 }}>
                {app.name}
            </Typography>

            <Box
                sx={{
                    display: 'flex',
                    gap: { xs: 3, md: 8 },
                    alignItems: 'flex-start',
                    flexDirection: { xs: 'column', md: 'row' },
                }}
            >
                <AppSettingsNav activeSection={activeSection} onSectionChange={handleSectionChange} />

                <Box sx={{ flex: 1, minWidth: 0 }}>
                    {activeSection === 'details' && <AppSettingsDetails editForm={editForm} />}
                    {activeSection === 'configurations' && <AppSettingsConfigurations editForm={editForm} />}
                    {activeSection === 'inputs' && <AppSettingsInputs editForm={editForm} />}
                    {activeSection === 'outputs' && <AppSettingsOutputs editForm={editForm} />}

                    <AppSettingsFooter onCancel={handleCancel} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
                </Box>
            </Box>
        </Box>
    );
}

export default AppSettings;
