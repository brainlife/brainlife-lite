// src/features/Landing/EcosystemSection.tsx
import { Box, Flex, Text } from '@chakra-ui/react';
import { Network, Database, FileText, Play, Box as BoxIcon, LucideIcon } from 'lucide-react';
import logo from '@/assets/logo.svg';
import { motion } from 'framer-motion';

const MotionBox = motion(Box);

const parentVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.15,
        },
    },
};

const centerNodeVariants = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: {
        scale: 1,
        opacity: 1,
        transition: { type: 'spring', stiffness: 80, damping: 15 },
    },
};

const orbitRingsVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { duration: 0.6, ease: 'easeOut' },
    },
};

const nodesContainerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.06,
        },
    },
};

const nodeVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { type: 'spring', stiffness: 100, damping: 15 },
    },
};

interface NodeProps {
    icon: LucideIcon;
    title: string;
    description: string;
}

const EcosystemNode = ({ icon: IconComponent, title, description }: NodeProps) => (
    <Flex
        direction="row"
        alignItems="flex-start"
        gap="16px"
        maxW="290px"
        position="relative"
        zIndex={5}
        transition="transform 0.3s ease"
        _hover={{ transform: 'translateY(-2px)' }}
        textAlign="left"
        role="group"
    >
        {/* Icon Circle */}
        <Flex
            alignItems="center"
            justifyContent="center"
            w="48px"
            h="48px"
            borderRadius="full"
            bg="rgba(15, 23, 42, 0.65)"
            border="1px solid rgba(56, 189, 248, 0.25)"
            backdropFilter="blur(8px)"
            boxShadow="0 4px 12px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)"
            flexShrink={0}
            transition="all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
            _groupHover={{
                bg: 'rgba(15, 23, 42, 0.85)',
                borderColor: 'rgba(56, 189, 248, 0.8)',
                boxShadow: '0 0 25px rgba(56, 189, 248, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            }}
        >
            <IconComponent size={20} color="#f8fafc" />
        </Flex>

        {/* Text Column */}
        <Flex direction="column" gap="4px" pt="2px">
            {/* Title */}
            <Text
                fontSize="15px"
                fontWeight="700"
                color="white"
                fontFamily="'Work Sans', sans-serif"
                letterSpacing="-0.01em"
                lineHeight="1.2"
                transition="color 0.2s ease"
                _groupHover={{ color: '#38bdf8' }}
            >
                {title}
            </Text>

            {/* Description */}
            <Text
                fontSize="12.5px"
                color="rgba(248, 250, 252, 0.65)"
                lineHeight="1.45"
                fontFamily="'Work Sans', sans-serif"
                transition="color 0.2s ease"
                _groupHover={{ color: 'rgba(248, 250, 252, 0.85)' }}
            >
                {description}
            </Text>
        </Flex>
    </Flex>
);

export default function EcosystemSection() {
    const leftNodes = [
        {
            icon: Network,
            title: 'Apps & Pipelines',
            description: 'Run and share reproducible pipelines for a wide range of analyses.',
        },
        {
            icon: Database,
            title: 'Datasets',
            description: 'Access open neuroimaging datasets across modalities and species.',
        },
        {
            icon: FileText,
            title: 'Publications',
            description: 'Discover research powered by Brainlife and cite with confidence.',
        },
    ];

    const rightNodes = [
        {
            icon: FileText,
            title: 'Documentation',
            description: 'Guides, API references, and best practices to help you succeed.',
        },
        {
            icon: Play,
            title: 'Tutorials & Videos',
            description: 'Learn with step-by-step tutorials, webinars, and workshops.',
        },
        {
            icon: BoxIcon,
            title: 'Visualization',
            description: 'Explore results with Neuroglancer and other interactive viewers.',
        },
    ];

    return (
        <Box
            py={{ base: '40px', md: '60px', lg: '80px' }}
            position="relative"
            overflow="hidden"
            bg="transparent"
            borderTop="1px solid rgba(255, 255, 255, 0.05)"
        >
            {/* Ambient glows */}
            <Box
                position="absolute"
                left="50%"
                top="50%"
                transform="translate(-50%, -50%)"
                width={{ base: '280px', md: '500px', lg: '800px' }}
                height={{ base: '280px', md: '500px', lg: '800px' }}
                background="radial-gradient(circle, rgba(56, 189, 248, 0.04) 0%, rgba(139, 92, 246, 0.03) 40%, transparent 70%)"
                filter="blur(50px)"
                pointerEvents="none"
                zIndex={0}
            />

            <MotionBox
                maxW="1200px"
                mx="auto"
                px="24px"
                textAlign="center"
                position="relative"
                zIndex={2}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={parentVariants}
            >
                {/* Header */}
                <Text
                    fontSize="11px"
                    fontWeight="800"
                    letterSpacing="0.15em"
                    color="rgba(255, 255, 255, 0.4)"
                    textTransform="uppercase"
                    mb="12px"
                    fontFamily="'Work Sans', sans-serif"
                >
                    The Brainlife Ecosystem
                </Text>
                <Text
                    fontSize={{ base: '24px', md: '36px' }}
                    fontWeight="800"
                    color="white"
                    letterSpacing="-0.03em"
                    mb="12px"
                    fontFamily="'Work Sans', sans-serif"
                >
                    Everything you need for reproducible neuroscience research.
                </Text>

                {/* Desktop Solar/Orbit layout */}
                <Box
                    display={{ base: 'none', lg: 'block' }}
                    position="relative"
                    height="540px"
                    maxW="1100px"
                    mx="auto"
                    mt="40px"
                >
                    {/* SVG Orbit Rings */}
                    <MotionBox
                        variants={orbitRingsVariants}
                        position="absolute"
                        inset={0}
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        pointerEvents="none"
                        zIndex={1}
                    >
                        <svg width="1000" height="500" viewBox="0 0 1000 500">
                            {/* Inner concentric ellipses for visual density */}
                            <ellipse
                                cx="500"
                                cy="250"
                                rx="140"
                                ry="60"
                                fill="none"
                                stroke="rgba(56, 189, 248, 0.35)"
                                strokeWidth="1.2"
                            />
                            <ellipse
                                cx="500"
                                cy="250"
                                rx="190"
                                ry="80"
                                fill="none"
                                stroke="rgba(56, 189, 248, 0.28)"
                                strokeWidth="1.2"
                            />
                            <ellipse
                                cx="500"
                                cy="250"
                                rx="240"
                                ry="100"
                                fill="none"
                                stroke="rgba(56, 189, 248, 0.24)"
                                strokeWidth="1.2"
                            />
                            <ellipse
                                cx="500"
                                cy="250"
                                rx="290"
                                ry="120"
                                fill="none"
                                stroke="rgba(129, 140, 248, 0.2)"
                                strokeWidth="1.2"
                            />
                            <ellipse
                                cx="500"
                                cy="250"
                                rx="345"
                                ry="140"
                                fill="none"
                                stroke="rgba(129, 140, 248, 0.18)"
                                strokeWidth="1.2"
                                strokeDasharray="3 3"
                            />
                            <ellipse
                                cx="500"
                                cy="250"
                                rx="400"
                                ry="165"
                                fill="none"
                                stroke="rgba(192, 132, 252, 0.16)"
                                strokeWidth="1.5"
                                strokeDasharray="6 6"
                            />

                            {/* Glowing points along orbits */}
                            <circle
                                cx="364"
                                cy="214"
                                r="2.5"
                                fill="#38bdf8"
                                opacity="0.9"
                                filter="drop-shadow(0 0 4px #38bdf8)"
                            />
                            <circle
                                cx="664"
                                cy="214"
                                r="2.5"
                                fill="#38bdf8"
                                opacity="0.9"
                                filter="drop-shadow(0 0 4px #38bdf8)"
                            />
                            <circle cx="444" cy="166" r="2" fill="white" opacity="0.8" filter="drop-shadow(0 0 3px white)" />
                            <circle cx="556" cy="166" r="2" fill="white" opacity="0.8" filter="drop-shadow(0 0 3px white)" />
                            <circle
                                cx="324"
                                cy="274"
                                r="2.5"
                                fill="#818cf8"
                                opacity="0.9"
                                filter="drop-shadow(0 0 4px #818cf8)"
                            />
                            <circle
                                cx="676"
                                cy="274"
                                r="2.5"
                                fill="#818cf8"
                                opacity="0.9"
                                filter="drop-shadow(0 0 4px #818cf8)"
                            />
                            <circle cx="412" cy="318" r="2" fill="white" opacity="0.8" filter="drop-shadow(0 0 3px white)" />
                            <circle cx="588" cy="318" r="2" fill="white" opacity="0.8" filter="drop-shadow(0 0 3px white)" />
                            <circle
                                cx="500"
                                cy="414"
                                r="3"
                                fill="#38bdf8"
                                opacity="1"
                                filter="drop-shadow(0 0 6px #38bdf8)"
                            />
                            <circle cx="500" cy="86" r="2.5" fill="white" opacity="0.8" filter="drop-shadow(0 0 4px white)" />
                        </svg>
                    </MotionBox>

                    {/* Central Glowing Sun (Brainlife logo/icon) */}
                    <Box position="absolute" left="50%" top="250px" transform="translate(-50%, -50%)" zIndex={3}>
                        <MotionBox variants={centerNodeVariants}>
                            <Box
                                position="relative"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                                w="88px"
                                h="88px"
                            >
                                {/* Horizontal lens flare ray */}
                                <Box
                                    position="absolute"
                                    w="320px"
                                    h="1.5px"
                                    background="linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.8) 50%, transparent)"
                                    filter="blur(0.8px)"
                                    pointerEvents="none"
                                />
                                {/* Vertical lens flare ray */}
                                <Box
                                    position="absolute"
                                    w="1.5px"
                                    h="320px"
                                    background="linear-gradient(180deg, transparent, rgba(56, 189, 248, 0.8) 50%, transparent)"
                                    filter="blur(0.8px)"
                                    pointerEvents="none"
                                />
                                {/* Bright white core glow */}
                                <Box
                                    position="absolute"
                                    w="90px"
                                    h="90px"
                                    borderRadius="full"
                                    bg="rgba(56, 189, 248, 0.35)"
                                    filter="blur(10px)"
                                    pointerEvents="none"
                                />
                                <Box
                                    position="absolute"
                                    w="40px"
                                    h="40px"
                                    borderRadius="full"
                                    bg="white"
                                    filter="blur(4px)"
                                    opacity="0.85"
                                    pointerEvents="none"
                                />
                                {/* Outer glow circle */}
                                <Box
                                    position="absolute"
                                    inset="-12px"
                                    borderRadius="full"
                                    bg="rgba(56, 189, 248, 0.2)"
                                    filter="blur(14px)"
                                    animation="pulse 3s infinite alternate"
                                />
                                {/* Card-like circle */}
                                <Flex
                                    alignItems="center"
                                    justifyContent="center"
                                    w="80px"
                                    h="80px"
                                    borderRadius="full"
                                    bg="#0f172a"
                                    border="3px solid rgba(56, 189, 248, 0.9)"
                                    boxShadow="0 0 45px rgba(56, 189, 248, 0.8), inset 0 0 15px rgba(56, 189, 248, 0.4)"
                                >
                                    <img
                                        src={logo}
                                        alt="Brainlife Sun"
                                        style={{
                                            width: '44px',
                                            height: '44px',
                                            objectFit: 'contain',
                                        }}
                                    />
                                </Flex>
                            </Box>
                        </MotionBox>
                    </Box>

                    {/* Floating Nodes positioned along orbits */}
                    <MotionBox variants={nodesContainerVariants}>
                        {/* Left 1: Apps & Pipelines */}
                        <MotionBox variants={nodeVariants} position="absolute" left="60px" top="60px">
                            <EcosystemNode {...leftNodes[0]} />
                        </MotionBox>
                        {/* Left 2: Datasets */}
                        <MotionBox variants={nodeVariants} position="absolute" left="20px" top="240px">
                            <Box transform="translateY(-50%)">
                                <EcosystemNode {...leftNodes[1]} />
                            </Box>
                        </MotionBox>
                        {/* Left 3: Publications */}
                        <MotionBox variants={nodeVariants} position="absolute" left="200px" top="380px">
                            <EcosystemNode {...leftNodes[2]} />
                        </MotionBox>

                        {/* Right 1: Documentation */}
                        <MotionBox variants={nodeVariants} position="absolute" right="60px" top="60px">
                            <EcosystemNode {...rightNodes[0]} />
                        </MotionBox>
                        {/* Right 2: Tutorials */}
                        <MotionBox variants={nodeVariants} position="absolute" right="20px" top="240px">
                            <Box transform="translateY(-50%)">
                                <EcosystemNode {...rightNodes[1]} />
                            </Box>
                        </MotionBox>
                        {/* Right 3: Visualization */}
                        <MotionBox variants={nodeVariants} position="absolute" right="200px" top="380px">
                            <EcosystemNode {...rightNodes[2]} />
                        </MotionBox>
                    </MotionBox>
                </Box>

                {/* Mobile / Tablet grid flow */}
                <Box display={{ base: 'block', lg: 'none' }} mt="40px">
                    <Flex justify="center" mb="32px">
                        <Flex
                            alignItems="center"
                            justifyContent="center"
                            w="70px"
                            h="70px"
                            borderRadius="full"
                            bg="#0f172a"
                            border="2px solid rgba(56, 189, 248, 0.5)"
                            boxShadow="0 0 24px rgba(56, 189, 248, 0.2)"
                            position="relative"
                        >
                            <img src={logo} alt="Brainlife Sun" style={{ width: '38px', height: '38px' }} />
                        </Flex>
                    </Flex>

                    <MotionBox
                        variants={nodesContainerVariants}
                        display="flex"
                        flexDirection="column"
                        gap="24px"
                        px="16px"
                        alignItems="center"
                    >
                        {[...leftNodes, ...rightNodes].map((node, i) => (
                            <MotionBox key={i} variants={nodeVariants} w="100%" maxW="320px">
                                <EcosystemNode {...node} />
                            </MotionBox>
                        ))}
                    </MotionBox>
                </Box>
            </MotionBox>

            {/* Pulsing animations */}
            <style>{`
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 0.6; }
                    100% { transform: scale(1.15); opacity: 0.95; }
                }
            `}</style>
        </Box>
    );
}
