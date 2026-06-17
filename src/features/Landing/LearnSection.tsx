// src/features/Landing/LearnSection.tsx
import { Box, Flex, Grid, Image, Text, Link } from '@chakra-ui/react';
import { Play, Clock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import axialScan from '@/assets/landing/axial.jpeg';
import coronalScan from '@/assets/landing/coronal.jpg';
import tractography from '@/assets/landing/tractography.jpeg';
import connectomicsImg from '@/assets/landing/connectomics.png';

const MotionFlex = motion(Flex);

const learnParentVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

const learnCardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: 'easeOut' },
    },
};

interface VideoProps {
    title: string;
    duration: string;
    label: string;
    thumbnail: string;
}

const VideoCard = ({ title, duration, label, thumbnail }: VideoProps) => (
    <MotionFlex
        variants={learnCardVariants}
        direction="column"
        minW={{ base: '260px', sm: '290px' }}
        w={{ base: '260px', sm: '290px' }}
        flexShrink={0}
        cursor="pointer"
        role="group"
    >
        {/* Thumbnail Container */}
        <Box
            position="relative"
            borderRadius="12px"
            overflow="hidden"
            aspectRatio={16 / 9}
            mb="12px"
            bg="#070a13"
            border="1px solid rgba(255, 255, 255, 0.06)"
            transition="all 0.3s ease"
            _groupHover={{
                transform: 'scale(1.02)',
                borderColor: 'rgba(56, 189, 248, 0.3)',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.3)',
            }}
        >
            {/* Background Image */}
            <Image src={thumbnail} alt={title} w="100%" h="100%" objectFit="cover" />

            {/* Dark overlay */}
            <Box
                position="absolute"
                inset={0}
                bg="rgba(11, 14, 23, 0.4)"
                transition="background-color 0.3s ease"
                _groupHover={{ bg: 'rgba(11, 14, 23, 0.55)' }}
            />

            {/* Play Button Overlay */}
            <Flex position="absolute" inset={0} alignItems="center" justifyContent="center">
                <Flex
                    alignItems="center"
                    justifyContent="center"
                    w="44px"
                    h="44px"
                    borderRadius="full"
                    bg="rgba(255, 255, 255, 0.9)"
                    color="#0b0e17"
                    transition="all 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
                    _groupHover={{
                        transform: 'scale(1.1)',
                        bg: '#38bdf8',
                        color: 'white',
                        boxShadow: '0 0 20px rgba(56, 189, 248, 0.5)',
                    }}
                >
                    <Play size={18} fill="currentColor" style={{ marginLeft: '2px' }} />
                </Flex>
            </Flex>

            {/* Duration Badge */}
            <Flex
                position="absolute"
                bottom="8px"
                right="8px"
                px="6px"
                py="2.5px"
                borderRadius="4px"
                bg="rgba(11, 14, 23, 0.85)"
                border="1px solid rgba(255, 255, 255, 0.1)"
                alignItems="center"
                gap="4px"
            >
                <Clock size={10} color="rgba(255, 255, 255, 0.7)" />
                <Text fontSize="10px" fontWeight="700" color="white" fontFamily="monospace">
                    {duration}
                </Text>
            </Flex>

            {/* Top Label */}
            <Box
                position="absolute"
                top="8px"
                left="8px"
                px="6.5px"
                py="2.5px"
                borderRadius="4px"
                bg="rgba(56, 189, 248, 0.15)"
                border="1px solid rgba(56, 189, 248, 0.3)"
                color="#38bdf8"
                fontSize="9px"
                fontWeight="800"
                letterSpacing="0.05em"
                textTransform="uppercase"
            >
                {label}
            </Box>
        </Box>

        {/* Title */}
        <Text
            fontSize="14px"
            fontWeight="700"
            color="white"
            lineHeight="1.35"
            fontFamily="'Work Sans', sans-serif"
            transition="color 0.2s ease"
            _groupHover={{ color: '#38bdf8' }}
        >
            {title}
        </Text>
    </MotionFlex>
);

export default function LearnSection() {
    const videos = [
        {
            title: 'Getting started with Brainlife',
            duration: '16:45',
            label: 'Tutorial',
            thumbnail: axialScan,
        },
        {
            title: 'fMRI preprocessing pipeline',
            duration: '17:22',
            label: 'Tutorial',
            thumbnail: coronalScan,
        },
        {
            title: 'Tractography with MRTrix3',
            duration: '20:15',
            label: 'Tutorial',
            thumbnail: tractography,
        },
        {
            title: 'Visualize results in Neuroglancer',
            duration: '14:15',
            label: 'Tutorial',
            thumbnail: connectomicsImg,
        },
    ];

    return (
        <Box
            py={{ base: '48px', md: '72px', lg: '96px' }}
            position="relative"
            overflow="hidden"
            bg="transparent"
            borderTop="1px solid rgba(255, 255, 255, 0.05)"
        >
            {/* Glow */}
            <Box
                position="absolute"
                left="-10%"
                bottom="-10%"
                width="500px"
                height="500px"
                background="radial-gradient(circle, rgba(56, 189, 248, 0.02) 0%, transparent 60%)"
                filter="blur(80px)"
                pointerEvents="none"
                zIndex={0}
            />

            <Box maxW="1400px" mx="auto" px="24px" position="relative" zIndex={2}>
                <Grid
                    templateColumns={{ base: '1fr', lg: '300px 1fr' }}
                    gap={{ base: '32px', lg: '48px' }}
                    alignItems="center"
                >
                    {/* Left Column: Heading */}
                    <Flex direction="column" justify="center">
                        <Text
                            fontSize="11px"
                            fontWeight="800"
                            letterSpacing="0.12em"
                            color="rgba(255, 255, 255, 0.4)"
                            textTransform="uppercase"
                            mb="12px"
                            fontFamily="'Work Sans', sans-serif"
                        >
                            Education & Community
                        </Text>
                        <Text
                            fontSize={{ base: '26px', md: '36px' }}
                            fontWeight="800"
                            color="white"
                            letterSpacing="-0.03em"
                            lineHeight="1.15"
                            mb="16px"
                            fontFamily="'Work Sans', sans-serif"
                        >
                            Learn with Brainlife
                        </Text>
                        <Text
                            fontSize="14px"
                            color="rgba(248, 250, 252, 0.65)"
                            lineHeight="1.5"
                            mb="24px"
                            fontFamily="'Work Sans', sans-serif"
                        >
                            Tutorials, videos, and workshops to accelerate your research.
                        </Text>

                        <Link
                            href="https://brainlife.io/docs/"
                            target="_blank"
                            rel="noopener noreferrer"
                            display="inline-flex"
                            alignItems="center"
                            gap="6px"
                            fontSize="13px"
                            fontWeight="700"
                            color="#38bdf8"
                            _hover={{ color: '#60a5fa', textDecoration: 'none' }}
                        >
                            Explore resources
                            <ArrowRight size={14} />
                        </Link>
                    </Flex>

                    {/* Right Column: Horizontal Scrolling List */}
                    <Box
                        overflowX="auto"
                        pb="16px"
                        mx="-24px"
                        px="24px"
                        css={{
                            '&::-webkit-scrollbar': {
                                height: '6px',
                            },
                            '&::-webkit-scrollbar-track': {
                                background: 'rgba(255, 255, 255, 0.02)',
                                borderRadius: '3px',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                background: 'rgba(255, 255, 255, 0.1)',
                                borderRadius: '3px',
                            },
                            '&::-webkit-scrollbar-thumb:hover': {
                                background: 'rgba(255, 255, 255, 0.2)',
                            },
                        }}
                    >
                        <MotionFlex
                            variants={learnParentVariants}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.15 }}
                            gap="20px"
                        >
                            {videos.map((video, idx) => (
                                <VideoCard key={idx} {...video} />
                            ))}
                        </MotionFlex>
                    </Box>
                </Grid>
            </Box>
        </Box>
    );
}
