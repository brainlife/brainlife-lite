import { ENodeType, INodeAppData } from '@/components/Flowchart/Flowchart.types';
import { useGetFlowchartNodes } from '@/components/Flowchart/store/Flowchart.store.getters';
import useCreatePipelineRule from '@/hooks/useCreatePipelineRule';
import { getAppByIdHelper } from '@/hooks/useGetAppById';
import { IApp } from '@/models/App.model';
import { IProjectPipelinePlayground, IRule } from '@/models/Pipeline.model';
import {
    Box,
    Button,
    Heading,
    Modal,
    ModalBody,
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalOverlay,
    Progress,
    Text,
} from '@chakra-ui/react';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Node } from 'reactflow';
import { buildRule } from './ExportToPipelineModal.helpers';
import { appQueries } from '@/hooks/appQueries';

function ExportToPipelineModal({
    isOpen,
    handleClose,
    playground,
}: {
    isOpen: boolean;
    handleClose: () => void;
    playground: IProjectPipelinePlayground;
}) {
    const { projectId } = useParams<{ projectId: string }>();
    const { mutateAsync } = useCreatePipelineRule();
    const isInitialized = useRef(false);
    const flowchartNodes = useGetFlowchartNodes();
    const queryClient = useQueryClient();
    const [progress, setProgress] = useState(0);
    const [progressText, setProgressText] = useState('Setting up rules...');
    const [isComplete, setIsComplete] = useState(false);
    const [isError, setIsError] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (flowchartNodes.length === 0) return;
        if (!projectId) return;
        if (isInitialized.current) return;
        isInitialized.current = true;

        const buildRules = async () => {
            const rulesToBuild: IRule[] = [];
            const appNodes = flowchartNodes.filter((node) => node.data.nodeType === ENodeType.TASK_OR_RULE);
            const appsToMakeRulesFor: IApp[] = [];
            for (const flowchartNode of appNodes) {
                const typedNode = flowchartNode as Node<INodeAppData>;
                let app = queryClient.getQueryData(appQueries.detail(typedNode.data.appId).queryKey);
                if (!app) {
                    const appRes = await getAppByIdHelper(typedNode.data.appId);
                    if (!appRes) throw new Error('there was an error!');
                    app = appRes;
                }
                appsToMakeRulesFor.push(app);
                const rule = buildRule(
                    `${app.name} (Generated from playground: ${playground.name})`,
                    projectId,
                    app,
                    (flowchartNode.data as INodeAppData)?.config,
                    ((typedNode.data as INodeAppData).config._inputs || []).map((input) => {
                        const appInput = app.inputs.find((appInput) => appInput.id === input.id);
                        const extraDatatypeTagsMinusAppInputTags =
                            input.datatype_tags?.filter((t) => !(appInput?.datatype_tags || []).includes(t)) || [];

                        return {
                            id: input.id,
                            datatype_tags: extraDatatypeTagsMinusAppInputTags,
                        };
                    }),
                    app.outputs.map((output) => ({
                        id: output.id,
                        desc: '',
                        archive: output.archive,
                        output_tags: undefined,
                    }))
                );
                rule.stats = {};
                rule.active = false;
                rulesToBuild.push(rule);
            }
            try {
                let index = 0;
                for (const rule of rulesToBuild) {
                    index++;
                    setProgress((index / rulesToBuild.length) * 100);
                    const app = appsToMakeRulesFor.find((app) => app._id === rule.app);
                    const appname = app?.name || 'unknown';
                    setProgressText(`Adding ${appname} to the pipeline`);
                    await mutateAsync({
                        rule,
                        projectId,
                    });
                }
                setProgressText('All done!');
                setIsComplete(true);
            } catch (e) {
                setIsError(true);
                console.error(e);
            }
        };

        buildRules();
    }, [flowchartNodes, mutateAsync, playground.name, projectId, queryClient]);

    const handleGoToPipeline = () => {
        handleClose();
        setProgress(0);
        setIsError(false);
        setIsComplete(false);
        setProgressText('');
        navigate(`/projects/${projectId}/workflow/processing/pipeline`);
    };

    return (
        <Modal isOpen={isOpen} onClose={handleClose} size="xl">
            <ModalOverlay />
            <ModalContent pt="10">
                <ModalHeader py="2" mx="16">
                    <Box>
                        <Heading mb="1" size="md">
                            Export Apps to Automated Pipeline
                        </Heading>
                    </Box>
                </ModalHeader>
                <ModalCloseButton mr="16" color="red" />
                <ModalBody mx="16" display="flex" alignItems="center">
                    {isError ? (
                        <Text color="error" fontSize="sm">
                            There was an error
                        </Text>
                    ) : (
                        <Box h="100%" w="100%">
                            <Progress
                                sx={{ '& > div:first-of-type': { transitionProperty: 'width' } }}
                                colorScheme="primary"
                                h="16px"
                                value={progress}
                            />
                            <Text mt="2" fontSize="sm">
                                {progressText}
                            </Text>
                        </Box>
                    )}
                </ModalBody>
                <ModalFooter display="flex" mx="16">
                    <Box visibility={isComplete ? 'visible' : 'hidden'} justifyContent="flex-end">
                        <Button colorScheme="primary" onClick={handleGoToPipeline}>
                            Go to pipeline
                        </Button>
                    </Box>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
}

export default ExportToPipelineModal;
