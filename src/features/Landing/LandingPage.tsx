import { redirectToBrainlifeLogin } from '@/contexts/AuthContext.helpers';
import axialScan from '@/assets/landing/axial.jpeg';
import coronalScan from '@/assets/landing/coronal.jpg';
import tractography from '@/assets/landing/tractography.jpeg';
import microscopy from '@/assets/landing/microscopy.png';
import psOct from '@/assets/landing/ps-oct.png';
import logo from '@/assets/logo.svg';
import BrainOverlay from './BrainOverlay';
import PipelineDiagram from './PipelineDiagram';
import ProductShowcaseSection from './ProductShowcaseSection';
import HorizontalPipelineSection from './HorizontalPipelineSection';
import ExpandingReelSection from './ExpandingReelSection';
import ScrollTractographySection from './ScrollTractographySection';
import PreloaderCurtain from './PreloaderCurtain';
import ProudProductsSection from './ProudProductsSection';
import EcosystemSection from './EcosystemSection';
import ModalitiesSection from './ModalitiesSection';
import SkaiSection from './SkaiSection';
import ResearchSection from './ResearchSection';
import LearnSection from './LearnSection';
import ToolsSection from './ToolsSection';
import { Globe, History, Users, ChevronDown } from 'lucide-react';
import { Box, Button, Container, Flex, Stack, Text, Heading, Image, Link } from '@chakra-ui/react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useState, useRef } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const MotionBox = motion(Box);

const mriTiles = [
    { label: 'MRI', src: axialScan },
    { label: 'DWI', src: tractography },
    { label: 'fMRI', src: coronalScan },
    { label: 'Microscopy', src: microscopy },
    { label: 'PS-OCT', src: psOct },
];

const NIHLogo = () => (
    <Flex alignItems="center" gap="8px" filter="grayscale(100%)" opacity={0.3} _hover={{ opacity: 0.85 }} transition="all 0.25s ease">
        <svg viewBox="0 0 40 24" width="34px" height="20px" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M 4 12 L 20 2 L 36 12 L 20 22 Z" stroke="currentColor" strokeWidth="1.8" />
            <path d="M 14 12 H 26 M 20 6 V 18" stroke="currentColor" strokeWidth="1" opacity={0.5} />
        </svg>
        <Box textAlign="left" lineHeight="1.1">
            <Text
                fontSize="12px"
                fontWeight="800"
                letterSpacing="0.05em"
                color="white"
                fontFamily="'Inter', sans-serif"
            >
                NIH
            </Text>
            <Text fontSize="8px" color="#94a3b8" fontWeight="500" fontFamily="'Inter', sans-serif">
                National Institutes
                <br />
                of Health
            </Text>
        </Box>
    </Flex>
);

const StanfordLogo = () => (
    <Flex alignItems="center" gap="8px" filter="grayscale(100%)" opacity={0.3} _hover={{ opacity: 0.85 }} transition="all 0.25s ease">
        <svg viewBox="0 0 24 28" width="20px" height="24px" fill="currentColor">
            <path
                d="M 12 2 C 18 2 22 4 22 10 C 22 18 16 23 12 26 C 8 23 2 18 2 10 C 2 4 6 2 12 2 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
            />
            <path d="M 12 6 L 8 18 H 16 Z M 12 18 V 20" />
        </svg>
        <Box textAlign="left" lineHeight="1">
            <Text fontSize="12px" fontWeight="700" letterSpacing="-0.02em" color="white" fontFamily="Georgia, serif">
                Stanford
            </Text>
            <Text
                fontSize="9px"
                fontWeight="700"
                letterSpacing="0.12em"
                color="#94a3b8"
                textTransform="uppercase"
                fontFamily="'Inter', sans-serif"
            >
                Medicine
            </Text>
        </Box>
    </Flex>
);

const MITLogo = () => (
    <Flex alignItems="center" gap="8px" filter="grayscale(100%)" opacity={0.3} _hover={{ opacity: 0.85 }} transition="all 0.25s ease">
        <svg viewBox="0 0 32 24" width="28px" height="21px" fill="currentColor">
            <rect x="0" y="4" width="4" height="20" />
            <rect x="7" y="4" width="4" height="12" />
            <rect x="14" y="4" width="4" height="20" />
            <rect x="21" y="4" width="4" height="20" />
            <rect x="28" y="4" width="4" height="20" />
            <rect x="7" y="20" width="11" height="4" />
        </svg>
        <Box textAlign="left" lineHeight="1.1">
            <Text
                fontSize="8px"
                fontWeight="700"
                color="white"
                textTransform="uppercase"
                letterSpacing="0.02em"
                fontFamily="'Inter', sans-serif"
            >
                Massachusetts
                <br />
                Institute of
                <br />
                Technology
            </Text>
        </Box>
    </Flex>
);

const JohnsHopkinsLogo = () => (
    <Flex alignItems="center" gap="8px" filter="grayscale(100%)" opacity={0.3} _hover={{ opacity: 0.85 }} transition="all 0.25s ease">
        <svg viewBox="0 0 24 26" width="20px" height="22px" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path
                d="M 12 2 C 17 2 21 4 21 11 C 21 18 16 22 12 24 C 8 22 3 18 3 11 C 3 4 7 2 12 2 Z"
                strokeWidth="1.8"
            />
            <path d="M 6 10 H 18 M 12 6 V 18 M 8 15 H 16" opacity={0.7} />
        </svg>
        <Box textAlign="left" lineHeight="1">
            <Text
                fontSize="11px"
                fontWeight="700"
                letterSpacing="0.05em"
                color="white"
                fontFamily="'Times New Roman', serif"
            >
                JOHNS HOPKINS
            </Text>
            <Text
                fontSize="8px"
                fontWeight="600"
                letterSpacing="0.15em"
                color="#94a3b8"
                textTransform="uppercase"
                fontFamily="'Inter', sans-serif"
            >
                University
            </Text>
        </Box>
    </Flex>
);

const MoffittLogo = () => (
    <Flex alignItems="center" gap="8px" filter="grayscale(100%)" opacity={0.3} _hover={{ opacity: 0.85 }} transition="all 0.25s ease">
        <Box textAlign="left" lineHeight="1">
            <Text
                fontSize="12px"
                fontWeight="800"
                letterSpacing="0.05em"
                color="white"
                fontFamily="'Inter', sans-serif"
            >
                MOFFITT
            </Text>
            <Text
                fontSize="7px"
                fontWeight="700"
                letterSpacing="0.05em"
                color="#94a3b8"
                fontFamily="'Inter', sans-serif"
            >
                CANCER CENTER
            </Text>
        </Box>
        <svg viewBox="0 0 24 24" width="20px" height="20px" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <path d="M 6 12 C 9 9, 15 9, 18 12 C 15 15, 9 15, 6 12" />
        </svg>
    </Flex>
);

const UCSFLogo = () => (
    <Flex alignItems="center" gap="8px" filter="grayscale(100%)" opacity={0.3} _hover={{ opacity: 0.85 }} transition="all 0.25s ease">
        <Box textAlign="left" lineHeight="1">
            <Text
                fontSize="13px"
                fontWeight="900"
                letterSpacing="-0.04em"
                color="white"
                fontFamily="'Inter', sans-serif"
            >
                UCSF
            </Text>
        </Box>
        <Box textAlign="left" lineHeight="1.1" borderLeft="1px solid rgba(255,255,255,0.2)" pl="8px">
            <Text fontSize="8px" fontWeight="500" color="#94a3b8" fontFamily="'Inter', sans-serif">
                University of California
                <br />
                San Francisco
            </Text>
        </Box>
    </Flex>
);

export default function LandingPage() {
    const { scrollY } = useScroll();
    const containerRef = useRef<HTMLDivElement>(null);
    const [isScrolled, setIsScrolled] = useState(false);

    // Initialize Lenis Inertia Smooth Scroll
    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            orientation: 'vertical',
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.5,
        });

        lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);

        const handleScroll = () => {
            setIsScrolled(window.scrollY > 40);
        };
        window.addEventListener('scroll', handleScroll);

        return () => {
            lenis.destroy();
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        containerRef.current.style.setProperty('--mouse-x', `${x}px`);
        containerRef.current.style.setProperty('--mouse-y', `${y}px`);
    };

    // Brain moves upward at ~15% of scroll speed
    const brainY = useTransform(scrollY, [0, 2000], [0, -300]);

    // Light washes and radial glows move upward at ~10% of scroll speed
    const glowY = useTransform(scrollY, [0, 2000], [0, -200]);

    return (
        <Box
            ref={containerRef}
            onMouseMove={handleMouseMove}
            minHeight="100vh"
            overflow="hidden"
            position="relative"
            color="white"
            background="linear-gradient(to bottom, #1d2433 0%, #1d2433 20%, #131a26 40%, #121827 60%, #0b0e17 80%, #070a0f 100%)"
        >
            {/* Opening Preloader Curtain (Lizard Global style) */}
            <PreloaderCurtain />

            {/* Global mouse-following spotlight glow */}
            <Box
                position="absolute"
                inset={0}
                pointerEvents="none"
                zIndex={1}
                background="radial-gradient(1000px circle at var(--mouse-x, 0px) var(--mouse-y, 0px), rgba(58, 111, 124, 0.08) 0%, rgba(72, 108, 152, 0.04) 40%, transparent 70%)"
            />
            {/* Top-Left Glow */}
            <MotionBox
                position="absolute"
                inset={0}
                pointerEvents="none"
                zIndex={0}
                style={{ y: glowY }}
                background="radial-gradient(circle at 12% 12%, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 25%, transparent 55%)"
            />

            {/* Noise Texture Overlay */}
            <Box
                position="absolute"
                inset={0}
                pointerEvents="none"
                zIndex={1}
                opacity={0.015}
                mixBlendMode="overlay"
                backgroundImage='url("data:image/svg+xml,%3Csvg viewBox=\"0 0 200 200\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cfilter id=\"noiseFilter\"%3E%3CfeTurbulence type=\"fractalNoise\" baseFrequency=\"0.65\" numOctaves=\"3\" stitchTiles=\"stitch\"/%3E%3C/filter%3E%3Crect width=\"100%25\" height=\"100%25\" filter=\"url(%23noiseFilter)\"/%3E%3C/svg%3E")'
            />

            {/* Dynamic Glassmorphic Navbar */}
            <Box
                position="fixed"
                top={0}
                left={0}
                right={0}
                zIndex={100}
                transition="all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
                bg={isScrolled ? 'rgba(15, 23, 42, 0.88)' : 'transparent'}
                backdropFilter={isScrolled ? 'blur(20px)' : 'none'}
                borderBottom={isScrolled ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid transparent'}
                boxShadow={isScrolled ? '0 10px 30px rgba(0,0,0,0.35)' : 'none'}
            >
                <Container maxW="1400px" position="relative" zIndex={10}>
                    <Flex
                        alignItems="center"
                        justifyContent="space-between"
                        gap="24px"
                        py={isScrolled ? '12px' : '20px'}
                        px={{ base: '16px', md: '24px' }}
                        transition="padding 0.3s ease"
                    >
                        <Flex alignItems="center" gap="10px">
                            <Image src={logo} alt="Brainlife" w="32px" h="32px" objectFit="contain" />
                            <Text fontWeight={800} letterSpacing="-0.03em" fontSize="20px">
                                Brainlife
                            </Text>
                        </Flex>

                        <Button
                            onClick={redirectToBrainlifeLogin}
                            bg="white"
                            color="#1e293b"
                            px="20px"
                            py="8px"
                            borderRadius="6px"
                            fontWeight={700}
                            fontSize="13px"
                            border="1px solid rgba(15, 23, 42, 0.08)"
                            _hover={{
                                bg: '#f1f5f9',
                                boxShadow: '0 4px 12px rgba(255, 255, 255, 0.1)',
                            }}
                        >
                            Sign in
                        </Button>
                    </Flex>
                </Container>
            </Box>

            {/* HERO */}
            <Container
                maxW="1400px"
                position="relative"
                zIndex={2}
                pt={{ base: '48px', lg: '96px' }}
                pb={{ base: '40px', md: '60px', lg: '80px' }}
                minH={{ lg: '700px' }}
            >
                <Flex
                    direction={{ base: 'column', lg: 'row' }}
                    gap={{ base: '48px', lg: '32px' }}
                    alignItems="center"
                    px={{ base: '16px', md: '24px' }}
                    mt={{ lg: '-4rem' }}
                >
                    {/* Left Column */}
                    <Box flex="1 1 45%" minWidth={0} mt={{ md: '-32px', lg: '0px' }}>
                        <Heading
                            as="h1"
                            fontSize={{ base: '32px', sm: '48px', md: '56px', lg: '60px' }}
                            lineHeight={1.05}
                            fontWeight={800}
                            letterSpacing="-0.04em"
                            color="white"
                            fontFamily="'Work Sans', sans-serif"
                            mb="24px"
                            maxW="360px"
                        >
                            Science you can trust
                        </Heading>

                        <Text
                            fontSize={{ base: '16px', md: '20px' }}
                            lineHeight={1.5}
                            color="rgba(248, 250, 252, 0.7)"
                            fontWeight={400}
                            fontFamily="'Work Sans', sans-serif"
                            maxW="480px"
                            mb="40px"
                        >
                            Datasets, models and AI workflows fully traceable
                        </Text>

                        <Stack direction="row" spacing="24px" align="center" mb="40px" flexWrap="wrap">
                            <Button
                                onClick={redirectToBrainlifeLogin}
                                px="20px"
                                py="8px"
                                h="38px"
                                borderRadius="6px"
                                bg="white"
                                color="#1e293b"
                                fontSize="13px"
                                fontWeight={600}
                                transition="all 0.2s ease"
                                fontFamily="'Work Sans', sans-serif"
                                _hover={{
                                    bg: '#f1f5f9',
                                    boxShadow: '0 2px 8px rgba(255, 255, 255, 0.15)',
                                }}
                            >
                                Explore Platform
                            </Button>

                            <Link
                                href="https://brainlife.io/docs/"
                                target="_blank"
                                rel="noopener noreferrer"
                                display="inline-flex"
                                alignItems="center"
                                gap="4px"
                                fontSize="14px"
                                fontWeight="600"
                                color="rgba(255, 255, 255, 0.72)"
                                _hover={{ color: 'white', textDecoration: 'none' }}
                                transition="color 0.2s ease"
                            >
                                Documentation
                                <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
                            </Link>
                        </Stack>

                        <Box pt="0">
                            <Flex gap={{ base: '20px', md: '36px' }} wrap="wrap">
                                <Flex align="flex-start" gap="8px">
                                    <Globe
                                        size={16}
                                        color="rgba(255, 255, 255, 0.42)"
                                        style={{ marginTop: '2px', flexShrink: 0 }}
                                    />
                                    <Text
                                        fontSize="11px"
                                        color="rgba(255, 255, 255, 0.52)"
                                        lineHeight="1.35"
                                        fontFamily="'Work Sans', sans-serif"
                                    >
                                        Open-source
                                        <br />
                                        and transparent
                                    </Text>
                                </Flex>
                                <Flex align="flex-start" gap="8px">
                                    <History
                                        size={16}
                                        color="rgba(255, 255, 255, 0.42)"
                                        style={{ marginTop: '2px', flexShrink: 0 }}
                                    />
                                    <Text
                                        fontSize="11px"
                                        color="rgba(255, 255, 255, 0.52)"
                                        lineHeight="1.35"
                                        fontFamily="'Work Sans', sans-serif"
                                    >
                                        Reproducible
                                        <br />
                                        and versioned
                                    </Text>
                                </Flex>
                                <Flex align="flex-start" gap="8px">
                                    <Users
                                        size={16}
                                        color="rgba(255, 255, 255, 0.42)"
                                        style={{ marginTop: '2px', flexShrink: 0 }}
                                    />
                                    <Text
                                        fontSize="11px"
                                        color="rgba(255, 255, 255, 0.52)"
                                        lineHeight="1.35"
                                        fontFamily="'Work Sans', sans-serif"
                                    >
                                        Built for research.
                                        <br />
                                        Shared with the world.
                                    </Text>
                                </Flex>
                            </Flex>
                        </Box>
                    </Box>

                    {/* Right Column */}
                    <Box
                        flex="1 1 55%"
                        minWidth={0}
                        position="relative"
                        minH={{ base: 'auto', md: '820px' }}
                        display="flex"
                        flexDirection="column"
                        w="100%"
                    >
                        <Box position="relative" flex={1} minH="778px" overflow="visible">
                            <Flex
                                direction="column"
                                alignItems="center"
                                position={{ base: 'relative', md: 'absolute' }}
                                left={{ md: '-207px' }}
                                top={{ md: '24px' }}
                                zIndex={5}
                                w={{ base: '100%', md: '620px' }}
                                gap="24px"
                            >
                                {/* MRI tiles */}
                                <Flex direction="column" alignItems="center" gap="8px" w="100%">
                                    <Text
                                        fontSize="10px"
                                        fontWeight="700"
                                        letterSpacing="0.1em"
                                        color="rgba(255, 255, 255, 0.42)"
                                        textTransform="uppercase"
                                        fontFamily="'Work Sans', sans-serif"
                                    >
                                        Input Data
                                    </Text>
                                    <Flex
                                        gap="12px"
                                        justifyContent="center"
                                        flexWrap="wrap"
                                        px={{ base: '16px', md: '0px' }}
                                    >
                                        {mriTiles.map((tile) => (
                                            <Box
                                                key={tile.label}
                                                w={{ base: '88px', md: '111px' }}
                                                h={{ base: '110px', md: '139px' }}
                                                borderRadius="8px"
                                                bg="#0f172a"
                                                backgroundImage={`url(${tile.src})`}
                                                backgroundSize="cover"
                                                backgroundRepeat="no-repeat"
                                                backgroundPosition="center"
                                                display="flex"
                                                flexDirection="column"
                                                justifyContent="flex-end"
                                                alignItems="center"
                                                pb="9.6px"
                                                border="1px solid rgba(255,255,255,0.08)"
                                                boxShadow="0 20px 40px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.12)"
                                                position="relative"
                                                overflow="hidden"
                                                transition="transform 0.2s ease, border-color 0.2s ease"
                                                _hover={{
                                                    transform: 'translateY(-2px)',
                                                    borderColor: 'rgba(255,255,255,0.25)',
                                                }}
                                            >
                                                <Box
                                                    position="absolute"
                                                    inset={0}
                                                    background="linear-gradient(to bottom, transparent 60%, rgba(15, 23, 42, 0.9) 100%)"
                                                />
                                                <Text
                                                    fontSize="10px"
                                                    color="white"
                                                    fontWeight={700}
                                                    letterSpacing="0.05em"
                                                    zIndex={2}
                                                >
                                                    {tile.label}
                                                </Text>
                                            </Box>
                                        ))}
                                    </Flex>
                                </Flex>

                                <Box
                                    w="100%"
                                    px={{ base: '16px', md: '0px' }}
                                    transform="scale(0.9)"
                                    transformOrigin="top center"
                                >
                                    <PipelineDiagram />
                                </Box>
                            </Flex>

                            <Box display={{ base: 'none', md: 'block' }}>
                                <BrainOverlay yOffset={brainY} />
                            </Box>
                        </Box>
                    </Box>
                </Flex>
            </Container>

            {/* expanding showreel section */}
            <ExpandingReelSection />

            {/* product studio showcase */}
            {/* <ProductShowcaseSection /> */}

            {/* pinned horizontal pipeline track */}
            <HorizontalPipelineSection />

            {/* products we are proud of */}
            <ProudProductsSection />

            {/* scroll-ticked 3d brain tractography section */}
            {/* <ScrollTractographySection /> */}

            {/* other sections */}
            <EcosystemSection />
            <ModalitiesSection />
            <SkaiSection />
            <ResearchSection />
            <LearnSection />
            <ToolsSection />

            {/* institutional trust */}
            <Box
                py={{ base: '40px', md: '60px', lg: '80px' }}
                bg="transparent"
                borderTop="1px solid rgba(255, 255, 255, 0.05)"
                position="relative"
                zIndex={2}
            >
                <Container maxW="1200px" mx="auto" px="24px">
                    <Flex direction="column" gap="24px" textAlign="center">
                        <Text
                            fontSize="11px"
                            fontWeight="700"
                            letterSpacing="0.12em"
                            color="rgba(255, 255, 255, 0.4)"
                            textTransform="uppercase"
                            fontFamily="'Work Sans', sans-serif"
                        >
                            Trusted by leading research institutions worldwide
                        </Text>

                        <Flex wrap="wrap" justify="center" align="center" gap={{ base: '32px', md: '48px' }} py="12px">
                            <NIHLogo />
                            <StanfordLogo />
                            <MITLogo />
                            <JohnsHopkinsLogo />
                            <MoffittLogo />
                            <UCSFLogo />
                            <Text
                                fontSize="11px"
                                fontWeight="700"
                                color="rgba(255, 255, 255, 0.3)"
                                fontFamily="'Inter', sans-serif"
                            >
                                &amp; many more
                            </Text>
                        </Flex>
                    </Flex>
                </Container>
            </Box>
        </Box>
    );
}
