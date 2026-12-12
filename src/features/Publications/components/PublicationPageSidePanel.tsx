import { Box, Tab, Tabs, Typography } from '@mui/material';
import { IPublicationRelease } from '@/domains/publication/Publication.model';
import React, { useMemo } from 'react';

export enum EPublicationTab {
    PUBLICATION = 'PUBLICATION',
    TITLE = 'TITLE',
    DATA = 'DATA',
    PREPROCESSING = 'PREPROCESSING',
    ANALYSIS = 'ANALYSIS',
}

function PublicationPageSidePanel({
    releases,
    currentTabIndex,
    onScroll,
}: {
    releases: IPublicationRelease[];
    currentTabIndex: number;
    onScroll: (index: number, tab: EPublicationTab) => void;
}) {
    const totalTabs = 1 + releases.length * 4;
    const tabValue = useMemo(() => {
        if (typeof currentTabIndex === 'number' && currentTabIndex >= 0 && currentTabIndex < totalTabs) {
            return currentTabIndex;
        }
        return 0;
    }, [currentTabIndex, totalTabs]);

    return (
        <Box sx={{ width: 240, minWidth: 240, ml: 2, mt: 1 }}>
            <Box sx={{ position: 'sticky', top: 32, maxHeight: 'calc(100vh - 4rem)', overflowY: 'auto' }}>
                <Tabs orientation="vertical" value={tabValue} sx={{ borderRight: 1, borderColor: 'divider' }}>
                    <Tab
                        value={0}
                        label={
                            <Typography
                                variant="subtitle2"
                                fontWeight="bold"
                                sx={{ textTransform: 'none', width: '100%', textAlign: 'left' }}
                            >
                                Publication
                            </Typography>
                        }
                        onClick={() => onScroll(0, EPublicationTab.PUBLICATION)}
                        sx={{ alignItems: 'flex-start', minHeight: 36, py: 0.5 }}
                    />
                    {releases.map(({ name, _id }, index) => {
                        const baseVal = 1 + index * 4;
                        return (
                            <React.Fragment key={_id || index}>
                                <Tab
                                    value={baseVal}
                                    label={
                                        <Typography
                                            variant="subtitle2"
                                            fontWeight="bold"
                                            color="primary.main"
                                            sx={{ textTransform: 'none', width: '100%', textAlign: 'left' }}
                                        >
                                            {name}
                                        </Typography>
                                    }
                                    onClick={() => onScroll(index, EPublicationTab.TITLE)}
                                    sx={{ alignItems: 'flex-start', minHeight: 36, py: 0.5 }}
                                />
                                <Tab
                                    value={baseVal + 1}
                                    label={
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ textTransform: 'none', width: '100%', textAlign: 'left', pl: 2 }}
                                        >
                                            Data
                                        </Typography>
                                    }
                                    onClick={() => onScroll(index, EPublicationTab.DATA)}
                                    sx={{ alignItems: 'flex-start', minHeight: 30, py: 0.25 }}
                                />
                                <Tab
                                    value={baseVal + 2}
                                    label={
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ textTransform: 'none', width: '100%', textAlign: 'left', pl: 2 }}
                                        >
                                            Preprocessing
                                        </Typography>
                                    }
                                    onClick={() => onScroll(index, EPublicationTab.PREPROCESSING)}
                                    sx={{ alignItems: 'flex-start', minHeight: 30, py: 0.25 }}
                                />
                                <Tab
                                    value={baseVal + 3}
                                    label={
                                        <Typography
                                            variant="body2"
                                            color="text.secondary"
                                            sx={{ textTransform: 'none', width: '100%', textAlign: 'left', pl: 2 }}
                                        >
                                            Analysis
                                        </Typography>
                                    }
                                    onClick={() => onScroll(index, EPublicationTab.ANALYSIS)}
                                    sx={{ alignItems: 'flex-start', minHeight: 30, py: 0.25 }}
                                />
                            </React.Fragment>
                        );
                    })}
                </Tabs>
            </Box>
        </Box>
    );
}

export default PublicationPageSidePanel;
