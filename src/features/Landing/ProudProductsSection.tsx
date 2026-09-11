import { Box, Container, Flex, Heading, Text, Image, Badge, SimpleGrid, Link } from '@chakra-ui/react';
import { ArrowUpRight, Sparkles, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import ezBidsImg from '@/assets/landing/Ezbids.png';
import ezGovImg from '@/assets/landing/ezgov.png';
import dicompareImg from '@/assets/landing/dicompare.png';
import hubImg from '@/assets/landing/hub.png';

const MotionBox = motion(Box);
const MotionImage = motion(Image);

export const proudProducts = [
    {
        id: 'ezbids',
        title: 'ezBIDS: Automated BIDS Converter',
        category: 'bids standard / automated dicom conversion / web validation',
        description: 'Convert raw DICOM & NIfTI datasets into standardized BIDS format directly in your web browser with automated AI-assisted validation.',
        image: ezBidsImg,
        badges: ['BIDS Standard', 'Zero Install', 'AI-Assisted'],
        url: 'https://brainlife.io/ezbids/',
    },
    {
        id: 'ezgov',
        title: 'ezGov: FAIR Data Governance',
        category: 'fair data / governance / compliance / access control',
        description: 'Manage dataset access permissions, data sharing agreements, IRB compliance metadata, and FAIR data publishing workflows.',
        image: ezGovImg,
        badges: ['FAIR Compliance', 'Access Control', 'IRB Metadata'],
        url: 'https://brainlife.io/',
    },
    {
        id: 'dicompare',
        title: 'DICOMpare: Header Comparison Studio',
        category: 'dicom headers / metadata inspection / diff comparison',
        description: 'Inspect multi-subject DICOM headers side-by-side to detect acquisition protocol drift, missing sequence parameters, and vendor variations.',
        image: dicompareImg,
        badges: ['DICOM Inspection', 'Protocol Diff', 'Multi-Modal'],
        url: 'https://brainlife.io/',
    },
    {
        id: 'hub',
        title: 'Brainlife App Hub & Ecosystem',
        category: 'app catalog / 500+ apps / open science / execution hub',
        description: 'Explore 500+ containerized neuroimaging algorithms for fMRI, dMRI, structural MRI, PET, and MEG analysis running on HPC GPU clusters.',
        image: hubImg,
        badges: ['500+ HPC Apps', 'Singularity', 'FAIR Reproducible'],
        url: 'https://brainlife.io/apps',
    },
];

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
                bg="radial-gradient(circle, rgba(92, 197, 216, 0.08) 0%, rgba(52, 211, 153, 0.04) 50%, transparent 80%)"
                filter="blur(100px)"
                pointerEvents="none"
            />

            {/* Giant Outlined Typography Background Watermark */}
            <Text
                fontSize={{ base: '80px', sm: '140px', md: '200px', lg: '260px' }}
                fontWeight={900}
                fontFamily="'Work Sans', sans-serif"
                color="transparent"
                style={{ WebkitTextStroke: '1px rgba(255, 255, 255, 0.04)' }}
                letterSpacing="-0.05em"
                lineHeight="0.8"
                userSelect="none"
                position="absolute"
                top="40px"
                left="50%"
                transform="translateX(-50%)"
                pointerEvents="none"
                whiteSpace="nowrap"
                zIndex={0}
            >
                PRODUCTS
            </Text>

            <Container maxW="1280px" position="relative" zIndex={2} px={{ base: '16px', md: '24px' }}>
                {/* Header Title */}
                <Box textAlign="center" mb={{ base: '40px', md: '64px' }}>
                    <Box
                        display="inline-flex"
                        alignItems="center"
                        gap="6px"
                        px="14px"
                        py="5px"
                        borderRadius="full"
                        bg="rgba(52, 211, 153, 0.12)"
                        border="1px solid rgba(52, 211, 153, 0.35)"
                        color="#34d399"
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
                        color="white"
                        letterSpacing="-0.03em"
                        fontFamily="'Work Sans', sans-serif"
                        lineHeight="1.1"
                        mb="16px"
                    >
                        Products we are{' '}
                        <Text
                            as="span"
                            bgGradient="linear(to-r, #34d399, #5cc5d8)"
                            bgClip="text"
                        >
                            proud of
                        </Text>
                    </Heading>

                    <Text
                        fontSize={{ base: '14px', md: '16px' }}
                        color="rgba(255, 255, 255, 0.65)"
                        maxW="640px"
                        mx="auto"
                        fontFamily="'Work Sans', sans-serif"
                    >
                        Discover our suite of open-source web applications engineered for reproducible neuroscience research and FAIR data processing.
                    </Text>
                </Box>

                {/* 2x2 Grid of Product Showcase Cards with Scale-In Animation */}
                <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={{ base: '24px', md: '36px' }}>
                    {proudProducts.map((product, index) => (
                        <MotionBox
                            key={product.id}
                            initial={{ opacity: 0, scale: 0.84, y: 40 }}
                            whileInView={{ opacity: 1, scale: 1, y: 0 }}
                            viewport={{ once: false, amount: 0.2 }}
                            transition={{
                                duration: 0.7,
                                ease: [0.16, 1, 0.3, 1],
                                delay: index * 0.12,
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
                                        borderColor: 'rgba(52, 211, 153, 0.5)',
                                        transform: 'translateY(-6px)',
                                        boxShadow: '0 30px 70px rgba(0, 0, 0, 0.7), 0 0 30px rgba(52, 211, 153, 0.2)',
                                    }}
                                    display="flex"
                                    flexDirection="column"
                                    h="100%"
                                >
                                    {/* Top Product Preview Image Container with Scale-In Effect */}
                                    <Box
                                        h={{ base: '220px', sm: '280px', md: '320px' }}
                                        w="100%"
                                        position="relative"
                                        overflow="hidden"
                                        bg="#080c14"
                                    >
                                        <MotionImage
                                            src={product.image}
                                            alt={product.title}
                                            w="100%"
                                            h="100%"
                                            objectFit="cover"
                                            objectPosition="top left"
                                            initial={{ scale: 1.14, opacity: 0.8 }}
                                            whileInView={{ scale: 1, opacity: 1 }}
                                            viewport={{ once: false, amount: 0.3 }}
                                            transition={{
                                                duration: 0.9,
                                                ease: [0.16, 1, 0.3, 1],
                                                delay: index * 0.15,
                                            }}
                                            _groupHover={{
                                                scale: 1.08,
                                            }}
                                        />
                                        <Box
                                            position="absolute"
                                            inset={0}
                                            bg="linear-gradient(to top, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.2) 60%, transparent 100%)"
                                        />

                                        <Badge
                                            position="absolute"
                                            top="16px"
                                            right="16px"
                                            bg="rgba(15, 23, 42, 0.85)"
                                            color="#34d399"
                                            border="1px solid rgba(52, 211, 153, 0.4)"
                                            backdropFilter="blur(12px)"
                                            px="10px"
                                            py="4px"
                                            borderRadius="full"
                                            fontSize="10px"
                                            fontWeight="800"
                                            display="flex"
                                            alignItems="center"
                                            gap="4px"
                                        >
                                            <ExternalLink size={11} />
                                            LAUNCH WEB APP
                                        </Badge>
                                    </Box>

                                    {/* Card Details Body */}
                                    <Box p={{ base: '20px', md: '28px' }} flex="1" display="flex" flexDirection="column" justify="space-between">
                                        <Box>
                                            <Text
                                                fontSize="12px"
                                                fontWeight="600"
                                                color="rgba(255, 255, 255, 0.5)"
                                                mb="10px"
                                                fontFamily="'Work Sans', sans-serif"
                                                letterSpacing="0.02em"
                                            >
                                                {product.category}
                                            </Text>

                                            <Heading
                                                as="h3"
                                                fontSize={{ base: '20px', md: '24px' }}
                                                fontWeight={800}
                                                color="white"
                                                fontFamily="'Work Sans', sans-serif"
                                                letterSpacing="-0.02em"
                                                mb="10px"
                                                display="flex"
                                                alignItems="center"
                                                justifyContent="space-between"
                                                _groupHover={{ color: '#34d399' }}
                                                transition="color 0.2s ease"
                                            >
                                                <span>{product.title}</span>
                                                <Flex
                                                    w="36px"
                                                    h="36px"
                                                    borderRadius="full"
                                                    bg="rgba(255, 255, 255, 0.06)"
                                                    align="center"
                                                    justify="center"
                                                    flexShrink={0}
                                                    _groupHover={{ bg: '#34d399', color: '#0f172a' }}
                                                    transition="all 0.25s ease"
                                                >
                                                    <ArrowUpRight size={18} />
                                                </Flex>
                                            </Heading>

                                            <Text
                                                fontSize={{ base: '13px', md: '14px' }}
                                                color="rgba(255, 255, 255, 0.7)"
                                                lineHeight="1.6"
                                                mb="20px"
                                                fontFamily="'Work Sans', sans-serif"
                                            >
                                                {product.description}
                                            </Text>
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

