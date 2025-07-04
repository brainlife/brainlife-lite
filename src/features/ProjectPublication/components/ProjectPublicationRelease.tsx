import {
    AccordionButton,
    AccordionIcon,
    AccordionItem,
    AccordionPanel,
    Avatar,
    Badge,
    Box,
    Card,
    CardHeader,
    Heading,
    Link,
    Text,
} from '@chakra-ui/react';
import { forwardRef, useMemo } from 'react';
import Citation from '@components/Citation';
import CopyButtonCitation from '@/components/CopyButton/CopyButtonCitation';
import DatatypeChakra from '@/components/DatatypeChakra';
import { IApp } from '@models/App.model';
import { IPublicationRelease } from '@models/Publication.model';
import ExpandableTextChakra from '@/components/ExpandableTextChakra';

const Ref = forwardRef<
    {
        titleRef: HTMLDivElement | null;
        dataRef: HTMLHeadingElement | null;
        preprocessingRef: HTMLHeadingElement | null;
        analysisRef: HTMLHeadingElement | null;
    }[],
    IPublicationRelease & { index: number }
>(function ProjectPublicationRelease({ name, sets = [], index, apps = [], subjects, sessions, create_date }, ref) {
    const formattedDate = useMemo(() => {
        return new Date(create_date || '').toLocaleDateString();
    }, [create_date]);

    return (
        <Card variant="outline" mb="2">
            <AccordionItem
                ref={(el) => {
                    if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                        ref.current[index].titleRef = el;
                    }
                }}
            >
                {({ isExpanded }) => (
                    <>
                        <AccordionButton p="1rem">
                            <Heading color="primary.400" size="sm" ml="2">
                                {name}
                            </Heading>
                            <Box marginLeft="auto" mr="4">
                                <Badge fontSize="sm" mr="1" colorScheme="primary">
                                    Released: {formattedDate}
                                </Badge>
                                <Badge fontSize="sm" mr="1" colorScheme="teal">
                                    {subjects} subjects
                                </Badge>
                                <Badge fontSize="sm" colorScheme="teal">
                                    {sessions} sessions
                                </Badge>
                                <AccordionIcon />
                            </Box>
                        </AccordionButton>
                        <AccordionPanel bgColor="gray.50">
                            <Box mt="4">
                                <Box mb="4" bgColor="currBgColor" p="4" borderRadius="sm">
                                    <Heading
                                        color="primary.400"
                                        size="sm"
                                        ref={(el) => {
                                            if (!isExpanded) return;
                                            if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                                                ref.current[index].dataRef = el;
                                            }
                                        }}
                                    >
                                        Data
                                    </Heading>
                                    <Text color="muted" fontSize="sm">
                                        The following data objects are published as part of this release.
                                    </Text>
                                    <Box mt="2">
                                        {sets.length === 0 && (
                                            <Text color="warning" fontSize="sm">
                                                No data objects
                                            </Text>
                                        )}
                                        {(sets || []).map(({ _id, datatype, datatype_tags }, index) => (
                                            <Box key={_id || index} mb="2">
                                                <DatatypeChakra
                                                    supportsJupyterNotebook={datatype?.groupAnalysis || false}
                                                    datatypeTags={datatype_tags || []}
                                                    name={datatype?.name || ''}
                                                />
                                                <ExpandableTextChakra
                                                    textProps={{ color: 'gray.200', fontSize: 'sm' }}
                                                    showMoreColor="secondary.200"
                                                    text={datatype?.desc || ''}
                                                    noOfLines={3}
                                                />
                                            </Box>
                                        ))}
                                    </Box>
                                </Box>
                                <Box mb="4" bgColor="currBgColor" p="4" borderRadius="sm">
                                    <Heading
                                        color="primary.400"
                                        size="sm"
                                        ref={(el) => {
                                            if (!isExpanded) return;
                                            if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                                                ref.current[index].preprocessingRef = el;
                                            }
                                        }}
                                    >
                                        Preprocessing
                                    </Heading>
                                    <Text color="muted" fontSize="sm">
                                        The following Apps were used to generate the data in this release.
                                    </Text>
                                    <Box mt="2">
                                        {apps.length === 0 && (
                                            <Text color="warning" fontSize="sm">
                                                No apps
                                            </Text>
                                        )}
                                        {apps.map(({ _id, task, app }) => (
                                            <Card mb="4" variant="outline" key={_id}>
                                                <CardHeader p="2">
                                                    <Box display="flex" alignItems="center">
                                                        <Avatar mr="4" size="sm" src={(app as IApp).avatar} />
                                                        <Box flexGrow={1}>
                                                            <Heading
                                                                as={Link}
                                                                href={`https://github.com/${(app as IApp).github}/tree/${(app as IApp).github_branch}`}
                                                                target="_blank"
                                                                size="sm"
                                                                color="secondary"
                                                            >
                                                                {task?.name || ''}
                                                            </Heading>
                                                            <Citation doi={(app as IApp).doi || ''} />
                                                        </Box>
                                                        {/* this width is needed to stop overflow */}
                                                        <Box w="40px" minW="40px">
                                                            <CopyButtonCitation doi={(app as IApp).doi || ''} />
                                                        </Box>
                                                    </Box>
                                                </CardHeader>
                                            </Card>
                                        ))}
                                    </Box>
                                </Box>
                                <Box bgColor="currBgColor" p="4" borderRadius="sm">
                                    <Heading
                                        color="primary.400"
                                        size="sm"
                                        ref={(el) => {
                                            if (!isExpanded) return;
                                            if (typeof ref === 'object' && !!ref?.current && !!ref.current[index]) {
                                                ref.current[index].analysisRef = el;
                                            }
                                        }}
                                    >
                                        Analysis
                                    </Heading>
                                    <Text color="muted" fontSize="sm">
                                        The following jupyter notebook was used to perform an analysis of the data
                                    </Text>
                                    <Box mt="2">
                                        <Text color="warning" fontSize="sm">
                                            No notebook
                                        </Text>
                                    </Box>
                                </Box>
                            </Box>
                        </AccordionPanel>
                    </>
                )}
            </AccordionItem>
        </Card>
    );
});

export default Ref;
