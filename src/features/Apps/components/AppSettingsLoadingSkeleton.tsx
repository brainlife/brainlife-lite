import { SETTINGS_FORM_MAX_WIDTH } from '@/features/Apps/components/AppSettingsFormField';
import { AppSettingsSection } from '@/features/Apps/components/AppSettingsNav';
import { Box, Divider, Skeleton, Stack } from '@mui/material';

const DETAILS_MAX_WIDTH = 720;

const NAV_ITEM_HEIGHT = 52;

function FieldRowSkeleton({ isLast = false }: { isLast?: boolean }) {
    return (
        <Box sx={{ py: 1.5, borderBottom: isLast ? 0 : '1px solid', borderColor: 'divider' }}>
            <Skeleton variant="text" width={120} height={20} sx={{ mb: 0.75 }} />
            <Skeleton variant="text" width="55%" height={16} sx={{ mb: 1 }} />
            <Skeleton variant="rectangular" height={40} sx={{ borderRadius: 1, maxWidth: 560 }} />
        </Box>
    );
}

function CardSkeleton() {
    return (
        <Box
            sx={{
                p: 3,
                mb: 4,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                bgcolor: 'background.paper',
                boxShadow: 2,
            }}
        >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Skeleton variant="text" width={160} height={24} />
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <Skeleton variant="circular" width={28} height={28} />
                    <Skeleton variant="circular" width={28} height={28} />
                </Box>
            </Box>
            <Divider sx={{ mb: 1.5 }} />
            <Stack spacing={1.5}>
                <Skeleton variant="text" width={100} height={16} />
                <Skeleton variant="rectangular" height={40} sx={{ borderRadius: 1 }} />
                <Skeleton variant="text" width={120} height={16} />
                <Skeleton variant="rectangular" height={40} sx={{ borderRadius: 1 }} />
                <Skeleton variant="rectangular" height={72} sx={{ borderRadius: 1 }} />
            </Stack>
        </Box>
    );
}

function DetailsContentSkeleton() {
    return (
        <>
            <Divider />
            <Box sx={{ maxWidth: DETAILS_MAX_WIDTH, pb: 5 }}>
                <FieldRowSkeleton />
                <FieldRowSkeleton />
                <FieldRowSkeleton />
                <FieldRowSkeleton />
                <FieldRowSkeleton />
                <FieldRowSkeleton isLast />
            </Box>
        </>
    );
}

function CardSectionContentSkeleton() {
    return (
        <>
            <CardSkeleton />
            <CardSkeleton />
            <Skeleton variant="rectangular" width={120} height={32} sx={{ borderRadius: 1 }} />
        </>
    );
}

function AppSettingsLoadingSkeleton({ section }: { section: AppSettingsSection }) {
    const contentMaxWidth = section === 'details' ? DETAILS_MAX_WIDTH : SETTINGS_FORM_MAX_WIDTH;

    return (
        <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Skeleton variant="text" width={48} height={20} />
                <Skeleton variant="text" width={8} height={20} />
                <Skeleton variant="text" width={120} height={20} />
                <Skeleton variant="text" width={8} height={20} />
                <Skeleton variant="text" width={40} height={20} />
            </Box>

            <Skeleton variant="text" width={280} height={32} sx={{ mb: 3 }} />

            <Box
                sx={{
                    display: 'flex',
                    gap: { xs: 3, md: 8 },
                    alignItems: 'flex-start',
                    flexDirection: { xs: 'column', md: 'row' },
                }}
            >
                <Box
                    sx={{
                        width: { xs: '100%', md: 220 },
                        minWidth: { md: 220 },
                        flexShrink: 0,
                    }}
                >
                    <Stack spacing={0} divider={<Divider />}>
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton
                                key={index}
                                variant="rectangular"
                                height={NAV_ITEM_HEIGHT}
                                sx={{ borderRadius: 1 }}
                            />
                        ))}
                        <Skeleton variant="rectangular" height={NAV_ITEM_HEIGHT} sx={{ borderRadius: 1 }} />
                        <Skeleton
                            variant="rectangular"
                            height={NAV_ITEM_HEIGHT}
                            sx={{ borderRadius: 1, ml: 2, width: 'calc(100% - 16px)' }}
                        />
                        <Skeleton
                            variant="rectangular"
                            height={NAV_ITEM_HEIGHT}
                            sx={{ borderRadius: 1, ml: 2, width: 'calc(100% - 16px)' }}
                        />
                    </Stack>
                </Box>

                <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
                    <Stack spacing={2}>
                        <Box>
                            <Skeleton variant="text" width={160} height={32} sx={{ mb: 0.5 }} />
                            <Skeleton variant="text" width="min(100%, 420px)" height={20} />
                        </Box>

                        <Box sx={{ width: '100%', maxWidth: contentMaxWidth }}>
                            {section === 'details' ? <DetailsContentSkeleton /> : <CardSectionContentSkeleton />}
                        </Box>
                    </Stack>

                    <Box
                        sx={{
                            position: 'sticky',
                            bottom: 0,
                            mt: 4,
                            py: 2,
                            px: 2,
                            mx: -2,
                            bgcolor: 'background.paper',
                            borderTop: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 1.5,
                        }}
                    >
                        <Skeleton variant="rectangular" width={80} height={36} sx={{ borderRadius: 1 }} />
                        <Skeleton variant="rectangular" width={80} height={36} sx={{ borderRadius: 1 }} />
                    </Box>
                </Box>
            </Box>
        </>
    );
}

export default AppSettingsLoadingSkeleton;
