import { Tabs, TabList, Tab, Box, Heading } from '@chakra-ui/react';
import { IPublicationRelease } from '../../models/Publication.model';
import React from 'react';

export enum EPublicationTab {
    PUBLICATION = 'PUBLICATION',
    TITLE = 'TITLE',
    DATA = 'DATA',
    PREPROCESSING = 'PREPROCESSING',
    ANALYSIS = 'ANALYSIS',
}

function ProjectPublicationSidePanel({
    releases,
    currentTabIndex,
    onScroll,
}: {
    releases: IPublicationRelease[];
    currentTabIndex: number;
    onScroll: (index: number, tab: EPublicationTab) => void;
}) {
    return (
        <Box w="238px" minW="240px" ml={4} mt="4">
            <Box position="sticky" top={8} maxH="calc(100vh - 4rem)" overflowY="auto">
                <Tabs index={currentTabIndex} orientation="vertical" variant="line">
                    <TabList>
                        <Tab
                            display="flex"
                            justifyContent="flex-start"
                            onClick={() => onScroll(0, EPublicationTab.PUBLICATION)}
                        >
                            <Heading size="sm" textAlign="start">
                                Publication
                            </Heading>
                        </Tab>
                        {releases.map(({ name, _id }, index) => (
                            <React.Fragment key={_id}>
                                <Tab
                                    key={_id}
                                    display="flex"
                                    justifyContent="flex-start"
                                    onClick={() => onScroll(index, EPublicationTab.TITLE)}
                                >
                                    <Heading size="sm" textAlign="start">
                                        {name}
                                    </Heading>
                                </Tab>
                                <Tab
                                    display="flex"
                                    justifyContent="flex-start"
                                    onClick={() => onScroll(index, EPublicationTab.DATA)}
                                >
                                    <Heading ml="6" size="xs" textAlign="start">
                                        Data
                                    </Heading>
                                </Tab>
                                <Tab
                                    display="flex"
                                    justifyContent="flex-start"
                                    onClick={() => onScroll(index, EPublicationTab.PREPROCESSING)}
                                >
                                    <Heading ml="6" size="xs" textAlign="start">
                                        Preprocessing
                                    </Heading>
                                </Tab>
                                <Tab
                                    display="flex"
                                    justifyContent="flex-start"
                                    onClick={() => onScroll(index, EPublicationTab.ANALYSIS)}
                                >
                                    <Heading ml="6" size="xs" textAlign="start">
                                        Analysis
                                    </Heading>
                                </Tab>
                            </React.Fragment>
                        ))}
                    </TabList>
                </Tabs>
            </Box>
        </Box>
    );
}

export default ProjectPublicationSidePanel;
