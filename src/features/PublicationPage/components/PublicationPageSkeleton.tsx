import { getHeroOverlayGradient } from '@/features/PublicationPage/heroGradient.utils';
import { Box, Skeleton, Stack } from '@mui/material';
import {
    contentGroupSx,
    contentInnerSx,
    contentSectionHeaderSx,
    contentSectionSx,
    contentSx,
    footerInnerSx,
    footerSectionSx,
    footerSx,
    heroActiveTabSx,
    heroBadgesSx,
    heroBodyInnerSx,
    heroBodySx,
    heroNavInnerSx,
    heroNavSx,
    heroOverlaySx,
    heroSx,
    heroTabsInnerSx,
    heroTabsSx,
    heroTitleBlockSx,
    pageRootSx,
    skeletonFileBrowserRowDividerSx,
    skeletonFileBrowserRowSx,
    skeletonFileBrowserSx,
    skeletonFileBrowserTableSx,
    skeletonFileBrowserToolbarSx,
} from './PublicationPageHero.consts';

const heroBoneSx = { bgcolor: 'rgba(255, 255, 255, 0.22)', transform: 'none' };
const boneSx = { transform: 'none' };

const BADGE_WIDTHS = [196, 168, 88, 148];
const AUTHOR_WIDTHS = [96, 128, 112, 144, 88];
const FILE_ROW_WIDTHS = ['42%', '58%', '36%', '64%', '48%'];

function PublicationPageSkeleton() {
    return (
        <Box sx={pageRootSx} role="status" aria-busy="true" aria-label="Loading publication">
            <Box sx={heroSx}>
                <Box sx={heroOverlaySx} style={{ background: getHeroOverlayGradient() }} />
                <Box sx={heroNavSx}>
                    <Box sx={heroNavInnerSx}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                            <Skeleton variant="text" width={128} height={20} sx={heroBoneSx} />
                            <Skeleton variant="text" width={220} height={20} sx={heroBoneSx} />
                        </Stack>
                    </Box>
                </Box>
                <Box sx={heroBodySx}>
                    <Box sx={heroBodyInnerSx}>
                        <Box sx={heroTitleBlockSx}>
                            <Skeleton variant="text" width="78%" height={52} sx={heroBoneSx} />
                            <Skeleton variant="text" width="46%" height={52} sx={{ ...heroBoneSx, mb: 1 }} />
                            <Skeleton variant="text" width="68%" height={22} sx={heroBoneSx} />
                            <Skeleton variant="text" width="48%" height={22} sx={{ ...heroBoneSx, mb: 2 }} />
                            <Box sx={heroBadgesSx}>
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
                <Box sx={heroTabsSx}>
                    <Box sx={heroTabsInnerSx}>
                        <Box sx={heroActiveTabSx}>
                            <Skeleton variant="text" width={84} height={18} sx={heroBoneSx} />
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box sx={contentSx}>
                <Box sx={contentInnerSx}>
                    <Box sx={contentGroupSx}>
                        <Box component="section" sx={contentSectionSx}>
                            <Box sx={contentSectionHeaderSx}>
                                <Skeleton variant="text" width={168} height={24} sx={boneSx} />
                            </Box>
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
                        </Box>

                        <Box component="section" sx={contentSectionSx}>
                            <Box sx={contentSectionHeaderSx}>
                                <Skeleton variant="text" width={210} height={24} sx={boneSx} />
                            </Box>
                            <Stack direction="row" spacing={1.5} useFlexGap sx={{ flexWrap: 'wrap' }}>
                                {AUTHOR_WIDTHS.map((width) => (
                                    <Skeleton key={width} variant="text" width={width} height={22} sx={boneSx} />
                                ))}
                            </Stack>
                            <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                                <Skeleton variant="text" width="72%" height={18} sx={boneSx} />
                                <Skeleton variant="text" width="54%" height={18} sx={boneSx} />
                            </Stack>
                        </Box>

                        <Box component="section" sx={contentSectionSx}>
                            <Box sx={contentSectionHeaderSx}>
                                <Skeleton variant="text" width={132} height={24} sx={boneSx} />
                            </Box>
                            <Box sx={skeletonFileBrowserSx}>
                                <Box sx={skeletonFileBrowserToolbarSx}>
                                    <Skeleton variant="rounded" width={72} height={32} sx={boneSx} />
                                    <Skeleton variant="rounded" height={32} sx={{ ...boneSx, flex: 1 }} />
                                </Box>
                                <Box sx={skeletonFileBrowserTableSx}>
                                    {FILE_ROW_WIDTHS.map((width, index) => (
                                        <Box
                                            key={width}
                                            sx={{
                                                ...skeletonFileBrowserRowSx,
                                                ...(index > 0 && skeletonFileBrowserRowDividerSx),
                                            }}
                                        >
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
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box sx={footerSx}>
                <Box sx={footerInnerSx}>
                    <Box sx={footerSectionSx}>
                        <Skeleton variant="text" width={120} height={20} sx={boneSx} />
                        <Skeleton variant="text" width="92%" sx={{ ...boneSx, mt: 1 }} />
                        <Skeleton variant="text" width="68%" sx={boneSx} />
                        <Skeleton variant="rounded" width={88} height={30} sx={{ ...boneSx, mt: 1.5 }} />
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}

export default PublicationPageSkeleton;
