import { getHeroOverlayGradient } from '@/features/Publications/heroGradient.utils';
import { Box, Skeleton, Stack } from '@mui/material';
import '../PublicationPage.pub2.css';

const heroBoneSx = { bgcolor: 'rgba(255, 255, 255, 0.22)', transform: 'none' };
const boneSx = { transform: 'none' };

const BADGE_WIDTHS = [196, 168, 88, 148];
const AUTHOR_WIDTHS = [96, 128, 112, 144, 88];
const FILE_ROW_WIDTHS = ['42%', '58%', '36%', '64%', '48%'];

function PublicationPageSkeleton() {
    return (
        <Box className="project-publication-pub2" role="status" aria-busy="true" aria-label="Loading publication">
            <Box className="org-hero">
                <Box className="org-hero-overlay" style={{ background: getHeroOverlayGradient() }} />
                <Box className="hero-nav">
                    <Box className="hero-nav-inner">
                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Skeleton variant="text" width={128} height={20} sx={heroBoneSx} />
                            <Skeleton variant="text" width={220} height={20} sx={heroBoneSx} />
                        </Stack>
                    </Box>
                </Box>
                <Box className="hero-body">
                    <Box className="hero-body-inner">
                        <Box className="org-title-block">
                            <Skeleton variant="text" width="78%" height={52} sx={heroBoneSx} />
                            <Skeleton variant="text" width="46%" height={52} sx={{ ...heroBoneSx, mb: 1 }} />
                            <Skeleton variant="text" width="68%" height={22} sx={heroBoneSx} />
                            <Skeleton variant="text" width="48%" height={22} sx={{ ...heroBoneSx, mb: 2 }} />
                            <Box className="org-meta-badges">
                                {BADGE_WIDTHS.map((width) => (
                                    <Skeleton
                                        key={width}
                                        variant="rounded"
                                        width={width}
                                        height={28}
                                        sx={{ ...heroBoneSx, borderRadius: '20px' }}
                                    />
                                ))}
                            </Box>
                        </Box>
                    </Box>
                </Box>
                <Box className="org-tabs">
                    <Box className="org-tabs-inner">
                        <Box className="org-tab active">
                            <Skeleton variant="text" width={84} height={18} sx={heroBoneSx} />
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box className="org-content">
                <Box className="org-content-inner">
                    <Box className="group-content">
                        <section className="content-section">
                            <div className="section-header">
                                <Skeleton variant="text" width={168} height={24} sx={boneSx} />
                            </div>
                            <Skeleton variant="text" width="96%" sx={boneSx} />
                            <Skeleton variant="text" width="100%" sx={boneSx} />
                            <Skeleton variant="text" width="92%" sx={boneSx} />
                            <Skeleton variant="text" width="74%" sx={{ ...boneSx, mb: 2 }} />
                            <Skeleton variant="text" width="98%" sx={boneSx} />
                            <Skeleton variant="text" width="90%" sx={boneSx} />
                            <Skeleton variant="text" width="64%" sx={boneSx} />
                            <Skeleton
                                variant="text"
                                width={88}
                                height={22}
                                sx={{ ...boneSx, display: 'block', mx: 'auto', mt: 1.5 }}
                            />
                        </section>

                        <section className="content-section">
                            <div className="section-header">
                                <Skeleton variant="text" width={210} height={24} sx={boneSx} />
                            </div>
                            <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                                {AUTHOR_WIDTHS.map((width) => (
                                    <Skeleton key={width} variant="text" width={width} height={22} sx={boneSx} />
                                ))}
                            </Stack>
                            <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                                <Skeleton variant="text" width="72%" height={18} sx={boneSx} />
                                <Skeleton variant="text" width="54%" height={18} sx={boneSx} />
                            </Stack>
                        </section>

                        <section className="content-section">
                            <div className="section-header">
                                <Skeleton variant="text" width={132} height={24} sx={boneSx} />
                            </div>
                            <Box className="pub2-path-browser">
                                <Box className="pub2-path-browser-toolbar">
                                    <Skeleton variant="rounded" width={72} height={32} sx={boneSx} />
                                    <Skeleton variant="rounded" height={32} sx={{ ...boneSx, flex: 1 }} />
                                </Box>
                                <Box className="pub2-path-browser-table">
                                    {FILE_ROW_WIDTHS.map((width) => (
                                        <Box key={width} className="pub2-path-browser-row">
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Skeleton variant="circular" width={16} height={16} sx={boneSx} />
                                                <Skeleton variant="text" width={width} height={20} sx={boneSx} />
                                            </Stack>
                                            <Skeleton
                                                variant="text"
                                                width={48}
                                                height={18}
                                                sx={{ ...boneSx, justifySelf: 'end' }}
                                            />
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </section>
                    </Box>
                </Box>
            </Box>

            <Box className="pub-footer">
                <Box className="pub-footer-inner">
                    <div className="footer-section">
                        <Skeleton variant="text" width={120} height={20} sx={boneSx} />
                        <Skeleton variant="text" width="92%" sx={{ ...boneSx, mt: 1 }} />
                        <Skeleton variant="text" width="68%" sx={boneSx} />
                        <Skeleton variant="rounded" width={88} height={30} sx={{ ...boneSx, mt: 1.5 }} />
                    </div>
                </Box>
            </Box>
        </Box>
    );
}

export default PublicationPageSkeleton;
