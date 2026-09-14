import React from 'react';
import { Box, Container, Flex, Heading, Text, Image, Badge, SimpleGrid, Link } from '@chakra-ui/react';
import type { ResponsiveValue } from '@chakra-ui/react';
import { ArrowUpRight, Sparkles, ExternalLink } from 'lucide-react';
import { motion, useInView } from 'framer-motion';
import ezBidsImg from '@/assets/landing/Ezbids.png';
import ezGovImg from '@/assets/landing/ezgov.png';
import dicompareImg from '@/assets/landing/dicompare.png';
import hubImg from '@/assets/landing/hub.png';

const MotionBox = motion.create(Box);

const proudProducts = [
    {
        id: 'ezbids',
        title: 'ezBIDS: Automated BIDS Converter',
        category: 'Automated BIDS & DICOM Conversion',
        description:
            'Convert raw DICOM & NIfTI datasets into standardized BIDS format directly in your web browser with automated AI-assisted validation.',
        image: ezBidsImg,
        badges: ['BIDS Standard', 'Zero Install', 'Automated QA'],
        url: 'https://brainlife.io/ezbids/',
    },
    {
        id: 'ezgov',
        title: 'ezGov: FAIR Data Governance',
        category: 'FAIR Governance & Access Control',
        description:
            'Manage dataset access permissions, data sharing agreements, IRB compliance metadata, and FAIR data publishing workflows.',
        image: ezGovImg,
        badges: ['FAIR Compliance', 'Access Control', 'IRB Metadata'],
        url: 'https://brainlife.io/',
    },
    {
        id: 'dicompare',
        title: 'DICOMpare: Header Comparison Studio',
        category: 'DICOM QA & Protocol Diffing',
        description:
            'Inspect multi-subject DICOM headers side-by-side to detect acquisition protocol drift, missing sequence parameters, and vendor variations.',
        image: dicompareImg,
        badges: ['DICOM Inspection', 'Protocol Diff', 'Multi-Subject'],
        url: 'https://brainlife.io/',
    },
    {
        id: 'hub',
        title: 'Brainlife App Hub & Ecosystem',
        category: 'Open Science Algorithm Catalog',
        description:
            'Explore 500+ containerized neuroimaging algorithms for fMRI, dMRI, structural MRI, PET, and MEG analysis running on HPC GPU clusters.',
        image: hubImg,
        badges: ['500+ HPC Apps', 'Singularity', 'FAIR Reproducible'],
        url: 'https://brainlife.io/apps',
    },
];

/**
 * Anakle-style word-by-word mask reveal:
 * Each word is clipped by an overflow:hidden wrapper and translates up from 110% to 0%.
 */
interface MaskWordRevealProps {
    text: string;
    fontSize?: ResponsiveValue<string | number>;
    color?: string;
    fontWeight?: ResponsiveValue<string | number>;
    lineHeight?: ResponsiveValue<string | number>;
    letterSpacing?: ResponsiveValue<string | number>;
    delay?: number;
    stagger?: number;
    fontFamily?: string;
    justify?: 'flex-start' | 'center' | 'flex-end';
    highlightWords?: string[];
    highlightGradient?: string;
}

const MaskWordReveal: React.FC<MaskWordRevealProps> = ({
    text,
    fontSize,
    color = 'white',
    fontWeight = 400,
    lineHeight = 1.4,
    letterSpacing,
    delay = 0,
    stagger = 0.025,
    fontFamily = "'Work Sans', sans-serif",
    justify = 'flex-start',
    highlightWords = [],
    highlightGradient = 'linear(to-r, #5cc5d8, #38bdf8)',
}) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-8% 0px' });
    const words = text.split(' ');

    return (
        <Box
            ref={ref}
            display="flex"
            flexWrap="wrap"
            justifyContent={justify}
            columnGap="0.28em"
            rowGap="0.1em"
            fontSize={fontSize}
            color={color}
            fontWeight={fontWeight}
            lineHeight={lineHeight}
            letterSpacing={letterSpacing}
            fontFamily={fontFamily}
        >
            {words.map((word, i) => {
                const cleanWord = word.replace(/[^a-zA-Z0-9]/g, '');
                const isHighlighted = highlightWords.includes(cleanWord);

                return (
                    <span
                        key={i}
                        style={{
                            display: 'inline-block',
                            overflow: 'hidden',
                            verticalAlign: 'bottom',
                        }}
                    >
                        <motion.span
                            style={{
                                display: 'inline-block',
                                willChange: 'transform',
                            }}
                            initial={{ y: '115%', opacity: 0 }}
                            animate={isInView ? { y: '0%', opacity: 1 } : { y: '115%', opacity: 0 }}
                            transition={{
                                duration: 0.6,
                                ease: [0.4, 1, 0.4, 1],
                                delay: delay + i * stagger,
                            }}
                        >
                            {isHighlighted ? (
                                <Text as="span" bgGradient={highlightGradient} bgClip="text">
                                    {word}
                                </Text>
                            ) : (
                                word
                            )}
                        </motion.span>
                    </span>
                );
            })}
        </Box>
    );
};

/**
 * Anakle-style horizontal curtain mask wipe for images
 */
interface MaskImageRevealProps {
    src: string;
    alt: string;
    delay?: number;
}

const MaskImageReveal: React.FC<MaskImageRevealProps> = ({ src, alt, delay = 0 }) => {
    const ref = React.useRef<HTMLDivElement>(null);
    const isInView = useInView(ref, { once: true, margin: '-10% 0px' });

    return (
        <Box ref={ref} position="relative" w="100%" h="100%" overflow="hidden" bg="#080c14">
            <motion.div
                style={{
                    width: '100%',
                    height: '100%',
                }}
                initial={{ clipPath: 'inset(0% 100% 0% 0%)', scale: 1.08 }}
                animate={
                    isInView
                        ? { clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }
                        : { clipPath: 'inset(0% 100% 0% 0%)', scale: 1.08 }
                }
                transition={{
                    clipPath: { duration: 0.85, ease: [0.25, 1, 0.35, 1], delay },
                    scale: { duration: 1.1, ease: [0.25, 1, 0.35, 1], delay },
                }}
            >
                <Image
                    src={src}
                    alt={alt}
                    w="100%"
                    h="100%"
                    objectFit="cover"
                    objectPosition="top left"
                    transition="transform 0.5s ease"
                    _groupHover={{ scale: 1.03 }}
                />
            </motion.div>
        </Box>
    );
};

export default function ProudProductsSection() {
    return (
        <Box
            py={{ base: '60px', md: '100px' }}
            bg="transparent"
            position="relative"
            overflow="hidden"
            borderTop="1px solid rgba(255, 255, 255, 0.06)"
        >
            {/* Background Ambient Glow */}
            <Box
                position="absolute"
                top="30%"
                left="50%"
                transform="translate(-50%, -50%)"
                w="1000px"
                h="600px"
                bg="radial-gradient(circle, rgba(92, 197, 216, 0.08) 0%, rgba(0, 112, 243, 0.04) 50%, transparent 80%)"
                filter="blur(100px)"
                pointerEvents="none"
            />

            <Container maxW="1280px" position="relative" zIndex={2} px={{ base: '16px', md: '24px' }}>
                {/* Header Title with Masked Reveal */}
                <Box
                    textAlign="center"
                    mb={{ base: '40px', md: '64px' }}
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                >
                    <Box
                        display="inline-flex"
                        alignItems="center"
                        gap="6px"
                        px="14px"
                        py="5px"
                        borderRadius="full"
                        bg="rgba(92, 197, 216, 0.12)"
                        border="1px solid rgba(92, 197, 216, 0.35)"
                        color="#5cc5d8"
                        fontSize="11px"
                        fontWeight="800"
                        letterSpacing="0.1em"
                        textTransform="uppercase"
                        fontFamily="'Work Sans', sans-serif"
                        mb="16px"
                    >
                        <Sparkles size={13} />
                        Featured Open-Source Suite
                    </Box>

                    <Heading
                        as="h2"
                        fontSize={{ base: '28px', sm: '40px', md: '52px' }}
                        fontWeight={900}
                        letterSpacing="-0.03em"
                        fontFamily="'Work Sans', sans-serif"
                        lineHeight="1.1"
                        mb="16px"
                        w="100%"
                    >
                        <MaskWordReveal
                            text="Products we are proud of"
                            fontSize={{ base: '28px', sm: '40px', md: '52px' }}
                            fontWeight={900}
                            letterSpacing="-0.03em"
                            justify="center"
                            highlightWords={['proud', 'of']}
                            delay={0.1}
                        />
                    </Heading>

                    <Box maxW="640px" mx="auto">
                        <MaskWordReveal
                            text="Discover our suite of open-source web applications engineered for reproducible neuroscience research and FAIR data processing."
                            fontSize={{ base: '14px', md: '16px' }}
                            color="rgba(255, 255, 255, 0.65)"
                            fontWeight={400}
                            justify="center"
                            delay={0.25}
                            stagger={0.015}
                        />
                    </Box>
                </Box>

                {/* 2x2 Grid of Product Showcase Cards */}
                <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: '24px', md: '36px' }}>
                    {proudProducts.map((product, index) => (
                        <MotionBox
                            key={product.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{
                                duration: 0.6,
                                ease: [0.16, 1, 0.3, 1],
                                delay: index * 0.1,
                            }}
                        >
                            <Link
                                href={product.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                _hover={{ textDecoration: 'none' }}
                            >
                                <Box
                                    bg="rgba(15, 23, 42, 0.75)"
                                    border="1px solid rgba(255, 255, 255, 0.1)"
                                    borderRadius="24px"
                                    overflow="hidden"
                                    backdropFilter="blur(20px)"
                                    boxShadow="0 20px 50px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.15)"
                                    transition="all 0.4s cubic-bezier(0.16, 1, 0.3, 1)"
                                    role="group"
                                    _hover={{
                                        borderColor: 'rgba(92, 197, 216, 0.5)',
                                        transform: 'translateY(-6px)',
                                        boxShadow: '0 30px 70px rgba(0, 0, 0, 0.7), 0 0 30px rgba(92, 197, 216, 0.2)',
                                    }}
                                    display="flex"
                                    flexDirection="column"
                                    h="100%"
                                >
                                    {/* Top Product Preview Image Container with Curtain Mask Wipe */}
                                    <Box
                                        pt={{ base: '16px', md: '20px' }}
                                        px={{ base: '16px', md: '20px' }}
                                        pb="0"
                                        w="100%"
                                    >
                                        <Box
                                            h={{ base: '190px', sm: '230px', md: '250px' }}
                                            w="100%"
                                            position="relative"
                                            overflow="hidden"
                                            borderRadius="16px"
                                            border="1px solid rgba(255, 255, 255, 0.14)"
                                            bg="#080c14"
                                            boxShadow="0 10px 30px rgba(0, 0, 0, 0.45)"
                                        >
                                            <MaskImageReveal
                                                src={product.image}
                                                alt={product.title}
                                                delay={0.15 + (index % 2) * 0.1}
                                            />

                                            <Box
                                                position="absolute"
                                                inset={0}
                                                pointerEvents="none"
                                                bg="linear-gradient(to top, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.1) 60%, transparent 100%)"
                                            />

                                            <Badge
                                                position="absolute"
                                                top="12px"
                                                right="12px"
                                                bg="rgba(15, 23, 42, 0.9)"
                                                color="#5cc5d8"
                                                border="1px solid rgba(92, 197, 216, 0.4)"
                                                backdropFilter="blur(12px)"
                                                px="10px"
                                                py="4px"
                                                borderRadius="full"
                                                fontSize="10px"
                                                fontWeight="800"
                                                display="flex"
                                                alignItems="center"
                                                gap="4px"
                                                zIndex={3}
                                            >
                                                <ExternalLink size={11} />
                                                LAUNCH WEB APP
                                            </Badge>
                                        </Box>
                                    </Box>

                                    {/* Card Details Body with Staggered Mask Reveal */}
                                    <Box
                                        p={{ base: '20px', md: '24px' }}
                                        flex="1"
                                        display="flex"
                                        flexDirection="column"
                                        justifyContent="space-between"
                                    >
                                        <Box>
                                            <Box mb="10px">
                                                <MaskWordReveal
                                                    text={product.category}
                                                    fontSize="12px"
                                                    fontWeight="600"
                                                    color="rgba(255, 255, 255, 0.5)"
                                                    letterSpacing="0.02em"
                                                    delay={0.2}
                                                />
                                            </Box>

                                            <Heading
                                                as="h3"
                                                fontSize={{ base: '20px', md: '24px' }}
                                                fontWeight={800}
                                                color="white"
                                                fontFamily="'Work Sans', sans-serif"
                                                letterSpacing="-0.02em"
                                                mb="10px"
                                                display="flex"
                                                alignItems="flex-start"
                                                justifyContent="space-between"
                                                gap="12px"
                                                _groupHover={{ color: '#5cc5d8' }}
                                                transition="color 0.2s ease"
                                            >
                                                <Box flex="1">
                                                    <MaskWordReveal
                                                        text={product.title}
                                                        fontSize={{ base: '20px', md: '24px' }}
                                                        fontWeight={800}
                                                        letterSpacing="-0.02em"
                                                        delay={0.25}
                                                    />
                                                </Box>
                                                <Flex
                                                    w="36px"
                                                    h="36px"
                                                    borderRadius="full"
                                                    bg="rgba(255, 255, 255, 0.06)"
                                                    align="center"
                                                    justify="center"
                                                    flexShrink={0}
                                                    mt="2px"
                                                    _groupHover={{ bg: '#5cc5d8', color: '#0f172a' }}
                                                    transition="all 0.25s ease"
                                                >
                                                    <ArrowUpRight size={18} />
                                                </Flex>
                                            </Heading>

                                            <Box mb="20px">
                                                <MaskWordReveal
                                                    text={product.description}
                                                    fontSize={{ base: '13px', md: '14px' }}
                                                    color="rgba(255, 255, 255, 0.7)"
                                                    lineHeight="1.6"
                                                    delay={0.35}
                                                    stagger={0.015}
                                                />
                                            </Box>
                                        </Box>

                                        {/* Badges List */}
                                        <Flex gap="8px" wrap="wrap">
                                            {product.badges.map((badge) => (
                                                <Badge
                                                    key={badge}
                                                    bg="rgba(255, 255, 255, 0.05)"
                                                    color="rgba(255, 255, 255, 0.8)"
                                                    border="1px solid rgba(255, 255, 255, 0.1)"
                                                    fontSize="10px"
                                                    fontWeight="700"
                                                    borderRadius="6px"
                                                    px="8px"
                                                    py="3px"
                                                    fontFamily="'Work Sans', sans-serif"
                                                >
                                                    {badge}
                                                </Badge>
                                            ))}
                                        </Flex>
                                    </Box>
                                </Box>
                            </Link>
                        </MotionBox>
                    ))}
                </SimpleGrid>
            </Container>
        </Box>
    );
}
