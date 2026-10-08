import Skai from '@/assets/skai.svg?react';
import { Box, CircularProgress, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import { CirclePlus, History, Send, Share2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ChatContent from './components/ChatContent';
import FormPrompt from './components/FormPrompt';
import PanelArea from './components/PanelArea';
import SessionModal from './components/SessionModal';
import TaskStatusBar from './components/TaskStatusBar';
import { useAssistantContext } from './contexts/AssistantContext';
import { EMessageType, IForm, IFormResponse, IPanel, IPlanStep } from './contexts/AssistantContext.types';
import { useSnackbar } from 'notistack';
import { useLocation, useNavigate } from 'react-router-dom';
import { SkaiLocationState } from './contexts/AssistantContext.types';

const consumedSkaiPromptIds = new Set<string>();

type DemoStep = IPlanStep & { status: string };

type DemoTurn = {
    user: string;
    plan: DemoStep[];
    draftingStatus: string;
    agent: string;
    panels: IPanel[];
};

const demoConversation: DemoTurn[] = [
    {
        user: "A family member has Alzheimer's and is taking Donepezil. I would like to understand which proteins this drug acts on",
        plan: [
            {
                label: 'Look up Donepezil pharmacology',
                status: 'Searching pharmacology references',
                calls: [
                    { server: 'drugbank', tool: 'get_drug', args: { query: 'donepezil' } },
                    { server: 'pubmed', tool: 'search', args: { query: 'donepezil pharmacology review' } },
                ],
            },
            {
                label: 'Identify primary molecular targets',
                status: 'Querying target databases',
                calls: [{ server: 'uniprot', tool: 'get_entry', args: { id: 'P22303' } }],
            },
            {
                label: 'Summarize mechanism of action',
                status: 'Synthesizing summary',
                calls: [],
            },
        ],
        draftingStatus: 'Drafting response',
        panels: [
            {
                id: 'donepezil-targets-table',
                type: 'TEXT',
                title: 'Donepezil — protein targets',
                content: [
                    '| Target | UniProt | Ki (nM) | Role |',
                    '| --- | --- | --- | --- |',
                    '| AChE | `P22303` | 6.7 | Primary inhibition |',
                    '| BChE | `P06276` | 7400 | Secondary inhibition |',
                    '',
                    '*Lower Ki indicates stronger binding affinity.*',
                ].join('\n'),
            },
            {
                id: 'donepezil-affinity-plot',
                type: 'PLOT',
                title: 'Binding affinity (pKi)',
                content: {
                    type: 'BAR',
                    data: [
                        { x: 'AChE', y: 8.17 },
                        { x: 'BChE', y: 5.13 },
                    ],
                    title: 'Donepezil pKi by target',
                    xLabel: 'Target enzyme',
                    yLabel: 'pKi (higher = stronger)',
                },
            },
        ],
        agent: [
            '**Donepezil** is a reversible cholinesterase inhibitor. It acts on two related enzymes [Donepezil — protein targets](panel://donepezil-targets-table):',
            '',
            '### Primary target',
            '- **Acetylcholinesterase (AChE)** — UniProt `P22303`',
            '  - Binds both the *peripheral anionic site* and the *catalytic active site*',
            '  - Prevents hydrolysis of acetylcholine in the synaptic cleft',
            '',
            '### Secondary target',
            '- **Butyrylcholinesterase (BChE)** — UniProt `P06276`',
            '  - Lower-affinity inhibition; contributes a smaller share of the overall effect',
            '',
            "The difference in affinity between AChE and BChE is substantial [Binding affinity (pKi)](panel://donepezil-affinity-plot). By raising synaptic acetylcholine, donepezil increases cholinergic tone in regions where ACh signaling has been depleted by neurodegeneration — the basis for its modest symptomatic benefit in Alzheimer's disease.",
        ].join('\n'),
    },
    {
        user: 'Where in the brain the drug works?',
        plan: [
            {
                label: 'Map cholinergic projection systems',
                status: 'Mapping projection systems',
                calls: [{ server: 'brain-atlas', tool: 'projections', args: { neurotransmitter: 'acetylcholine' } }],
            },
            {
                label: 'Locate basal forebrain nuclei',
                status: 'Locating basal forebrain nuclei',
                calls: [
                    { server: 'allen-atlas', tool: 'region_lookup', args: { name: 'nucleus basalis of Meynert' } },
                    { server: 'allen-atlas', tool: 'region_lookup', args: { name: 'medial septal nucleus' } },
                ],
            },
            {
                label: 'Identify cortical and hippocampal targets',
                status: 'Tracing cortical targets',
                calls: [{ server: 'allen-atlas', tool: 'projection_targets', args: { source: 'NBM' } }],
            },
        ],
        draftingStatus: 'Composing answer',
        panels: [
            {
                id: 'brain-region-table',
                type: 'TEXT',
                title: 'Cholinergic source → target regions',
                content: [
                    '| Source nucleus | Main targets | Function supported |',
                    '| --- | --- | --- |',
                    '| Nucleus basalis of Meynert | Neocortex (frontal, parietal, temporal) | Attention, executive function |',
                    '| Medial septal nucleus | Hippocampus | Memory consolidation |',
                    '| Diagonal band of Broca | Hippocampus, olfactory bulb | Memory, olfactory processing |',
                ].join('\n'),
            },
            {
                id: 'cholinergic-loss-plot',
                type: 'PLOT',
                title: "Cholinergic neuron loss in Alzheimer's",
                content: {
                    type: 'BAR',
                    data: [
                        { x: 'NBM', y: 75 },
                        { x: 'Medial septum', y: 45 },
                        { x: 'Diagonal band', y: 38 },
                        { x: 'Striatum', y: 12 },
                    ],
                    title: 'Approx. neuron loss by region (%)',
                    xLabel: 'Region',
                    yLabel: 'Loss vs. age-matched controls (%)',
                },
            },
        ],
        agent: [
            "Donepezil acts throughout the CNS, but its **therapeutic relevance in Alzheimer's disease** is concentrated in the cholinergic projection systems originating in the **basal forebrain** [Cholinergic source → target regions](panel://brain-region-table).",
            '',
            '### Source nuclei (basal forebrain)',
            '- **Nucleus basalis of Meynert (NBM)** — principal cortical projection source',
            '- **Medial septal nucleus** — projects to the hippocampus',
            '- **Diagonal band of Broca** — projects to the hippocampus and olfactory bulb',
            '',
            '### Target regions',
            '- **Hippocampus** — memory consolidation',
            '- **Entorhinal cortex** — gateway between cortex and hippocampus',
            '- **Neocortex** (frontal, parietal, temporal) — attention and executive function',
            '',
            "These circuits are among the **earliest and most severely affected** by cholinergic neuron loss in Alzheimer's [Cholinergic neuron loss in Alzheimer's](panel://cholinergic-loss-plot), which is why boosting acetylcholine here can transiently improve *memory* and *attention*.",
        ].join('\n'),
    },
    {
        user: "Can you find a DANDI dataset related to Alzheimer's and show me a sample?",
        plan: [
            {
                label: 'Search DANDI archive for Alzheimer-related dandisets',
                status: 'Searching DANDI archive',
                calls: [
                    { server: 'dandi', tool: 'search', args: { query: "Alzheimer's disease" } },
                    { server: 'dandi', tool: 'search', args: { query: 'amyloid plaque imaging' } },
                ],
            },
            {
                label: 'Inspect the most relevant dandiset',
                status: 'Fetching dandiset metadata',
                calls: [{ server: 'dandi', tool: 'get_dandiset', args: { id: '000026' } }],
            },
            {
                label: 'Locate a Zarr-backed imaging asset',
                status: 'Listing assets',
                calls: [
                    {
                        server: 'dandi',
                        tool: 'list_assets',
                        args: { dandiset: '000026', file_type: 'application/x-zarr' },
                    },
                ],
            },
            {
                label: 'Build a Neuroglancer view of the volume',
                status: 'Preparing visualization',
                calls: [
                    {
                        server: 'neuroglancer',
                        tool: 'build_state',
                        args: { source: 's3://dandiarchive/zarr/1cd1a161-ca2c-4121-b97a-eeb98f00ce01' },
                    },
                ],
            },
        ],
        draftingStatus: 'Composing summary',
        panels: [
            {
                id: 'dandi-alzheimer-summary',
                type: 'TEXT',
                title: 'DANDI:000026 — overview',
                content: [
                    '| Field | Value |',
                    '| --- | --- |',
                    '| Dandiset | `DANDI:000026` |',
                    '| Title | Light-sheet microscopy of mouse brain |',
                    '| Species | *Mus musculus* (mouse model) |',
                    '| Modality | Light-sheet fluorescence microscopy |',
                    '| File type | OME-Zarr volumetric image |',
                    '| Relevance | Amyloid-plaque distribution in cortical layers |',
                ].join('\n'),
            },
            {
                id: 'dandi-alzheimer-viz',
                type: 'VISUALIZATION',
                title: 'Neuroglancer — DANDI:000026 sample asset',
                content: {
                    url: 'https://neuroglancer-demo.appspot.com/#!%7B%22dimensions%22:%7B%22x%22:%5B0.000010072%2C%22m%22%5D%2C%22y%22:%5B0.000010072%2C%22m%22%5D%2C%22z%22:%5B0.000010072%2C%22m%22%5D%7D%2C%22position%22:%5B2258.29296875%2C2033.53515625%2C2606.5%5D%2C%22crossSectionScale%22:1%2C%22projectionScale%22:8192%2C%22layers%22:%5B%7B%22type%22:%22image%22%2C%22source%22:%22https://dandiarchive.s3.amazonaws.com/zarr/1cd1a161-ca2c-4121-b97a-eeb98f00ce01%22%2C%22tab%22:%22source%22%2C%22name%22:%22d9923f19-e072-4b3e-a124-09a3016232fb%22%7D%5D%2C%22selectedLayer%22:%7B%22layer%22:%22d9923f19-e072-4b3e-a124-09a3016232fb%22%7D%2C%22layout%22:%22xy%22%7D',
                },
            },
        ],
        agent: [
            'I searched the **DANDI archive** for Alzheimer-relevant imaging datasets and pulled the metadata for the best match.',
            '',
            '### What I found',
            '- **DANDI:000026** — a light-sheet microscopy volume of mouse brain tissue stored as OME-Zarr [DANDI:000026 — overview](panel://dandi-alzheimer-summary)',
            '- The asset is well-suited for inspecting amyloid-plaque distribution across cortical layers',
            '- Native resolution ~10 µm isotropic, large enough to navigate region by region [Neuroglancer — DANDI:000026 sample asset](panel://dandi-alzheimer-viz)',
            '',
            'From here you can correlate the imaged regions with the **basal forebrain → cortex** circuitry discussed earlier and look for plaque density patterns in the affected projection targets.',
        ].join('\n'),
    },
];

function Assistant() {
    const { enqueueSnackbar } = useSnackbar();
    const {
        sendMessage,
        startNewChat,
        loadSession,
        deleteSession,
        messages,
        panels,
        removePanel,
        taskStatuses,
        dismissTaskStatus,
        cancelTask,
        isLoading,
        injectMessage,
        updateMessage,
        addPanel,
        focusedPanel,
        sessions,
        sessionsLoading,
        currentSessionId,
        shareSession,
    } = useAssistantContext();
    const [userMessage, setUserMessage] = useState('');
    const [isDark, setIsDark] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const state = location.state as SkaiLocationState | null;
        const prompt = state?.prompt?.trim();
        if (!prompt || !state?.id || consumedSkaiPromptIds.has(state.id)) return;
        consumedSkaiPromptIds.add(state.id);
        sendMessage(EMessageType.TEXT, prompt);
        navigate(location.pathname, { replace: true, state: null });
    }, [location.pathname, location.state, navigate, sendMessage]);

    useEffect(() => {
        if (isLoading) return;
        const t = setTimeout(() => setIsDark(true), 100);
        return () => clearTimeout(t);
    }, [isLoading]);

    // Resizable split between chat and panel area
    const containerRef = useRef<HTMLDivElement>(null);
    const [chatWidthPct, setChatWidthPct] = useState(60);
    const isDividerDragging = useRef(false);
    const dividerStartX = useRef(0);
    const dividerStartPct = useRef(60);

    const handleDividerMouseDown = useCallback(
        (e: React.MouseEvent) => {
            isDividerDragging.current = true;
            dividerStartX.current = e.clientX;
            dividerStartPct.current = chatWidthPct;
            e.preventDefault();
        },
        [chatWidthPct]
    );

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isDividerDragging.current || !containerRef.current) return;
            const rect = containerRef.current.getBoundingClientRect();
            const newPct = ((e.clientX - rect.left) / rect.width) * 100;
            setChatWidthPct(Math.max(20, Math.min(80, newPct)));
        };

        const handleMouseUp = () => {
            isDividerDragging.current = false;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    // A trailing unanswered agent FORM suspends the turn: render it above the
    // input and block the text channel until it is submitted (§5.5).
    const lastMessage = messages[messages.length - 1];
    const activeForm =
        lastMessage && lastMessage.type === EMessageType.FORM && !(lastMessage.content as IForm)?.response
            ? lastMessage
            : null;

    const handleSubmit = (e: React.FormEvent<HTMLFormElement> | React.KeyboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (activeForm) return;
        if (userMessage.trim() === '') return;
        sendMessage(EMessageType.TEXT, userMessage);
        setUserMessage('');
    };

    const handleFormSubmit = (responses: IFormResponse[]) => {
        if (!activeForm) return;
        const form = activeForm.content as IForm;
        const reference = form.id ?? activeForm.id;
        if (form.clientTool) {
            const token = responses.find((r) => r.id === 'token')?.value;
            sendMessage(EMessageType.TOOL_CALL, {
                tool: form.clientTool.tool,
                arguments: { token: String(token ?? '') },
                tool_call_id: form.clientTool.tool_call_id,
            });
        } else {
            sendMessage(EMessageType.FORM_RESPONSE, { reference, responses });
        }
        // fold the response in locally (as the server does on GET /sessions/{id})
        // so the prompt closes and the answered summary shows in the chat
        updateMessage(activeForm.id, { content: { ...form, response: { content: { reference, responses } } } });
    };

    const handleShare = async () => {
        if (!currentSessionId || messages.length === 0) {
            enqueueSnackbar('Start a conversation to share it', { variant: 'info' });
            return;
        }
        try {
            const token = await shareSession();
            if (!token) throw new Error('No share token in response');
            const url = `${window.location.origin}/skai/shared/${token}`;
            if (window.isSecureContext) {
                await navigator.clipboard.writeText(url);
                enqueueSnackbar('Share link copied to clipboard', { variant: 'success' });
            } else {
                enqueueSnackbar(`Share link: ${url}`, { variant: 'info' });
            }
        } catch (error) {
            console.error(error);
            enqueueSnackbar('Could not create share link', { variant: 'error' });
        }
    };

    const handleNewChat = async () => {
        try {
            await startNewChat();
        } catch (error) {
            console.error(error);
            enqueueSnackbar('There was an error', { variant: 'error' });
        }
    };

    const bottomRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // a just-answered form is also a "waiting on the agent" state
    const loadingNextMessage =
        messages.length > 0 &&
        (lastMessage.author !== 'AGENT' ||
            (lastMessage.type === EMessageType.FORM && !!(lastMessage.content as IForm)?.response));

    // const demoStartedRef = useRef(false);
    // useEffect(() => {
    //     if (isLoading) return;
    //     if (demoStartedRef.current) return;
    //     demoStartedRef.current = true;

    //     let cancelled = false;
    //     const timers: ReturnType<typeof setTimeout>[] = [];
    //     const intervals: ReturnType<typeof setInterval>[] = [];

    //     const sleep = (ms: number) =>
    //         new Promise<void>((resolve) => {
    //             const t = setTimeout(resolve, ms);
    //             timers.push(t);
    //         });

    //     const typeText = (text: string) =>
    //         new Promise<void>((resolve) => {
    //             let i = 0;
    //             const id = setInterval(() => {
    //                 if (cancelled) {
    //                     clearInterval(id);
    //                     resolve();
    //                     return;
    //                 }
    //                 i += 1;
    //                 setUserMessage(text.slice(0, i));
    //                 if (i >= text.length) {
    //                     clearInterval(id);
    //                     resolve();
    //                 }
    //             }, 35);
    //             intervals.push(id);
    //         });

    //     (async () => {
    //         await sleep(1000);
    //         for (const { user, plan, draftingStatus, agent, panels: turnPanels } of demoConversation) {
    //             if (cancelled) return;
    //             await typeText(user);
    //             if (cancelled) return;
    //             await sleep(400);
    //             injectMessage({
    //                 id: uuidv4(),
    //                 type: EMessageType.TEXT,
    //                 author: 'USER',
    //                 content: user,
    //                 sentAt: new Date(),
    //             });
    //             setUserMessage('');

    //             // Buffering pause — global loadingNextMessage spinner is visible here
    //             await sleep(1100);
    //             if (cancelled) return;

    //             // Drop the plan box with the first step in progress, no calls revealed yet
    //             const planSteps: IPlanStep[] = plan.map(({ label, calls }) => ({ label, calls }));
    //             const planId = uuidv4();
    //             injectMessage({
    //                 id: planId,
    //                 type: EMessageType.PLAN,
    //                 author: 'AGENT',
    //                 content: {
    //                     steps: planSteps,
    //                     doneCount: 0,
    //                     currentStepCalls: 0,
    //                     status: plan[0].status,
    //                     complete: false,
    //                 },
    //                 sentAt: new Date(),
    //             });

    //             for (let i = 0; i < plan.length; i += 1) {
    //                 // Reveal each MCP call for this step one at a time
    //                 for (let c = 1; c <= plan[i].calls.length; c += 1) {
    //                     await sleep(750);
    //                     if (cancelled) return;
    //                     updateMessage(planId, {
    //                         content: {
    //                             steps: planSteps,
    //                             doneCount: i,
    //                             currentStepCalls: c,
    //                             status: plan[i].status,
    //                             complete: false,
    //                         },
    //                     });
    //                 }

    //                 // Pause after the calls before marking the step done
    //                 await sleep(plan[i].calls.length === 0 ? 1500 : 850);
    //                 if (cancelled) return;

    //                 const nextStep = i + 1 < plan.length ? plan[i + 1] : undefined;
    //                 updateMessage(planId, {
    //                     content: {
    //                         steps: planSteps,
    //                         doneCount: i + 1,
    //                         currentStepCalls: 0,
    //                         status: nextStep ? nextStep.status : draftingStatus,
    //                         complete: false,
    //                     },
    //                 });
    //             }

    //             // Hold the drafting status before the answer starts streaming
    //             await sleep(1200);
    //             if (cancelled) return;

    //             // Mark the plan complete (hides the status line) and start the answer message
    //             updateMessage(planId, {
    //                 content: {
    //                     steps: planSteps,
    //                     doneCount: planSteps.length,
    //                     currentStepCalls: 0,
    //                     status: undefined,
    //                     complete: true,
    //                 },
    //             });

    //             const answerId = uuidv4();
    //             injectMessage({
    //                 id: answerId,
    //                 type: EMessageType.TEXT,
    //                 author: 'AGENT',
    //                 content: '',
    //                 sentAt: new Date(),
    //             });

    //             // Stream the answer word-by-word, dropping panels in at evenly spaced moments
    //             const tokens = agent.split(/(\s+)/);
    //             const panelDropIndices = turnPanels.map((_, idx) =>
    //                 Math.floor(((idx + 1) / (turnPanels.length + 1)) * tokens.length)
    //             );
    //             let body = '';
    //             for (let t = 0; t < tokens.length; t += 1) {
    //                 if (cancelled) return;
    //                 body += tokens[t];
    //                 updateMessage(answerId, { content: body });
    //                 const panelIdx = panelDropIndices.indexOf(t);
    //                 if (panelIdx !== -1) {
    //                     addPanel(turnPanels[panelIdx]);
    //                 }
    //                 await sleep(75);
    //             }

    //             // Make sure any panels not yet shown (e.g., due to rounding) still land
    //             turnPanels.forEach((p) => addPanel(p));

    //             await sleep(1400);
    //         }
    //     })();

    //     return () => {
    //         cancelled = true;
    //         timers.forEach(clearTimeout);
    //         intervals.forEach(clearInterval);
    //         demoStartedRef.current = false;
    //     };
    // }, [isLoading, injectMessage, updateMessage, addPanel]);
    const hasPanels = panels.length > 0;

    if (isLoading && messages.length === 0) {
        return (
            <Box
                sx={{
                    height: '100vh',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}
            >
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 2,
                    }}
                >
                    <CircularProgress size={50} color="primary" />
                </Box>
            </Box>
        );
    }

    return (
        <>
            <Box
                ref={containerRef}
                sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    height: '100vh',
                    backgroundColor: isDark ? '#11161f' : 'grey.200',
                    color: isDark ? 'common.white' : 'text.primary',
                    transition: 'background-color 300ms ease, color 300ms ease',
                    overflow: 'hidden',
                    userSelect: isDividerDragging.current ? 'none' : 'auto',
                }}
            >
                {/* Chat panel */}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        width: hasPanels ? `${chatWidthPct}%` : undefined,
                        flex: hasPanels ? undefined : 1,
                        minWidth: 0,
                        flexShrink: 0,
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease',
                    }}
                >
                    {/* Chat header */}
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            px: 1,
                            pt: 1,
                            gap: 0.5,
                            flexShrink: 0,
                        }}
                    >
                        <Tooltip title="Share conversation" placement="bottom">
                            <IconButton
                                size="small"
                                onClick={handleShare}
                                sx={{
                                    color: isDark ? 'rgba(255,255,255,0.5)' : 'text.secondary',
                                    '&:hover': { color: isDark ? 'rgba(255,255,255,0.9)' : 'text.primary' },
                                }}
                            >
                                <Share2 size={18} />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Conversations" placement="bottom">
                            <IconButton
                                size="small"
                                onClick={() => setModalOpen(true)}
                                sx={{
                                    color: isDark ? 'rgba(255,255,255,0.5)' : 'text.secondary',
                                    '&:hover': { color: isDark ? 'rgba(255,255,255,0.9)' : 'text.primary' },
                                }}
                            >
                                <History size={18} />
                            </IconButton>
                        </Tooltip>
                    </Box>

                    {/* Messages scroll area */}
                    <Box sx={{ flexGrow: 1, overflow: 'hidden', p: '2rem', pt: '1rem', boxSizing: 'border-box' }}>
                        <Box sx={{ overflow: 'auto', height: '100%' }} className="sleek-scrollbar">
                            {messages.length === 0 && (
                                <Box
                                    sx={{
                                        display: 'flex',
                                        width: '100%',
                                        height: '100%',
                                        justifyContent: 'center',
                                        textAlign: 'center',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: 2,
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                        <Skai style={{ width: '8rem', height: '8rem' }} />
                                    </Box>
                                    <Typography variant="h5" gutterBottom>
                                        Explore <em>skai</em>
                                    </Typography>
                                </Box>
                            )}
                            {messages.length > 0 && (
                                <ChatContent loadingNextMessage={loadingNextMessage} messages={messages} />
                            )}
                            <div ref={bottomRef} />
                        </Box>
                    </Box>

                    {/* Input */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', px: '2rem', mb: 4, position: 'relative' }}>
                        <TaskStatusBar tasks={taskStatuses} onDismiss={dismissTaskStatus} onCancel={cancelTask} />
                        {activeForm && (
                            <Box sx={{ position: 'absolute', bottom: '100%', left: '2rem', right: '2rem', zIndex: 2 }}>
                                <FormPrompt
                                    key={activeForm.id}
                                    form={activeForm.content as IForm}
                                    onSubmit={handleFormSubmit}
                                />
                            </Box>
                        )}
                        <form onSubmit={handleSubmit}>
                            <TextField
                                fullWidth
                                disabled={!!activeForm}
                                value={userMessage}
                                onChange={(e) => setUserMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSubmit(e);
                                    }
                                }}
                                sx={{
                                    backgroundColor: 'transparent',
                                    color: isDark ? 'common.white' : 'text.primary',
                                    borderRadius: '24px',
                                    transition: 'color 300ms ease',
                                    '& .MuiOutlinedInput-root': {
                                        backgroundColor: 'transparent',
                                        transition: 'color 300ms ease',
                                    },
                                    '& .MuiOutlinedInput-root fieldset': {
                                        borderColor: isDark ? 'primary.main' : 'grey.400',
                                        borderWidth: '1px',
                                        transition: 'border-color 300ms ease',
                                    },
                                    '& .MuiOutlinedInput-root:hover fieldset': {
                                        borderColor: isDark ? 'primary.light' : 'grey.500',
                                    },
                                    '& textarea': {
                                        transition: 'color 300ms ease',
                                    },
                                }}
                                size="medium"
                                placeholder={
                                    activeForm ? 'Answer the form above to continue...' : 'Type your message here...'
                                }
                                className="sleek-scrollbar"
                                multiline
                                maxRows={4}
                                slotProps={{
                                    input: {
                                        sx: {
                                            color: 'common.white',
                                            borderRadius: '24px',
                                            padding: '8px 2rem',
                                            textarea: {
                                                '&::-webkit-scrollbar': {
                                                    width: '6px',
                                                    backgroundColor: 'transparent',
                                                },
                                                '&::-webkit-scrollbar-thumb': {
                                                    backgroundColor: isDark ? 'grey.700' : 'grey.300',
                                                    borderRadius: '3px',
                                                    transition: 'background-color 300ms ease',
                                                },
                                                '&::-webkit-scrollbar-thumb:hover': {
                                                    backgroundColor: isDark ? 'grey.600' : 'grey.400',
                                                    cursor: 'pointer',
                                                },
                                                '&::-webkit-scrollbar-thumb:active': {
                                                    backgroundColor: isDark ? 'grey.500' : 'grey.500',
                                                    cursor: 'pointer',
                                                },
                                            },
                                        },
                                        endAdornment: (
                                            <>
                                                <Tooltip title="Send message" placement="top">
                                                    <IconButton
                                                        sx={{
                                                            color: isDark ? 'common.white' : 'text.primary',
                                                            transition: 'color 300ms ease, background-color 300ms ease',
                                                        }}
                                                        type="submit"
                                                    >
                                                        <Send />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="New chat" placement="top">
                                                    <IconButton
                                                        sx={{
                                                            color: isDark ? 'common.white' : 'text.primary',
                                                            transition: 'color 300ms ease, background-color 300ms ease',
                                                        }}
                                                        onClick={handleNewChat}
                                                    >
                                                        <CirclePlus />
                                                    </IconButton>
                                                </Tooltip>
                                            </>
                                        ),
                                    },
                                }}
                            />
                        </form>
                    </Box>
                </Box>

                {/* Resizable divider — only visible when panels exist */}
                <Box
                    onMouseDown={handleDividerMouseDown}
                    sx={{
                        width: hasPanels ? 6 : 0,
                        flexShrink: 0,
                        cursor: 'col-resize',
                        backgroundColor: 'primary.dark',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease, background-color 0.15s',
                        '&:hover, &:active': { backgroundColor: 'primary.main' },
                        zIndex: 1,
                    }}
                />

                {/* Panel area */}
                <Box
                    sx={{
                        width: hasPanels ? `${100 - chatWidthPct}%` : '0%',
                        minWidth: 0,
                        flexShrink: 0,
                        overflow: 'hidden',
                        borderLeft: hasPanels ? '1px solid' : 'none',
                        transition: isDividerDragging.current ? 'none' : 'width 350ms ease',
                        '--mui-palette-background-paper': '#1a2030',
                        '--mui-palette-grey-100': '#222a3a',
                        '--mui-palette-grey-200': '#2d3748',
                        '--mui-palette-grey-300': '#3a4660',
                        '--mui-palette-grey-900': '#e2e8f0',
                        '--mui-palette-text-primary': '#e2e8f0',
                        '--mui-palette-text-secondary': '#a0aec0',
                        '--mui-palette-action-hover': 'rgba(255, 255, 255, 0.06)',
                        backgroundColor: '#0c1117',
                        borderColor: 'rgba(255, 255, 255, 0.08)',
                        color: '#e2e8f0',
                    }}
                >
                    {hasPanels && <PanelArea panels={panels} onClosePanel={removePanel} focusedPanel={focusedPanel} />}
                </Box>
            </Box>

            <SessionModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                sessions={sessions}
                sessionsLoading={sessionsLoading}
                currentSessionId={currentSessionId}
                onLoadSession={loadSession}
                onDeleteSession={deleteSession}
            />
        </>
    );
}

export default Assistant;
