import { redirectToBrainlifeLogin } from '@/contexts/AuthContext';
import axialScan from '@/assets/landing/axial.jpeg';
import coronalScan from '@/assets/landing/coronal.jpg';
import tractography from '@/assets/landing/tractography.jpeg';
import logo from '@/assets/logo.svg';
import BrainOverlay from './BrainOverlay';
import PipelineDiagram from './PipelineDiagram';
import { ArrowRight, Lock, Shield, Users } from 'lucide-react';
import {
    Box,
    Button,
    Container,
    Flex,
    Stack,
    Text,
    Heading,
    Image,
    useTheme,
    Icon,
} from '@chakra-ui/react';


const mriTiles = [
    { label: 'MRI', src: axialScan, filter: 'none' },
    { label: 'DWI', src: tractography, filter: 'none' },
    { label: 'fMRI', src: coronalScan, filter: 'none' },
];

const NIHLogo = () => (
    <Flex alignItems="center" gap="8px" opacity={0.4} _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
        <svg viewBox="0 0 40 24" width="34px" height="20px" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M 4 12 L 20 2 L 36 12 L 20 22 Z" stroke="currentColor" strokeWidth="1.8" />
            <path d="M 14 12 H 26 M 20 6 V 18" stroke="currentColor" strokeWidth="1" opacity={0.5} />
        </svg>
        <Box textAlign="left" lineHeight="1.1">
            <Text fontSize="12px" fontWeight="800" letterSpacing="0.05em" color="white" fontFamily="'Inter', sans-serif">NIH</Text>
            <Text fontSize="8px" color="#94a3b8" fontWeight="500" fontFamily="'Inter', sans-serif">National Institutes<br />of Health</Text>
        </Box>
    </Flex>
);

const StanfordLogo = () => (
    <Flex alignItems="center" gap="8px" opacity={0.4} _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
        <svg viewBox="0 0 24 28" width="20px" height="24px" fill="currentColor">
            <path d="M 12 2 C 18 2 22 4 22 10 C 22 18 16 23 12 26 C 8 23 2 18 2 10 C 2 4 6 2 12 2 Z" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M 12 6 L 8 18 H 16 Z M 12 18 V 20" />
        </svg>
        <Box textAlign="left" lineHeight="1">
            <Text fontSize="12px" fontWeight="700" letterSpacing="-0.02em" color="white" fontFamily="Georgia, serif">Stanford</Text>
            <Text fontSize="9px" fontWeight="700" letterSpacing="0.12em" color="#94a3b8" textTransform="uppercase" fontFamily="'Inter', sans-serif">Medicine</Text>
        </Box>
    </Flex>
);

const MITLogo = () => (
    <Flex alignItems="center" gap="8px" opacity={0.4} _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
        <svg viewBox="0 0 32 24" width="28px" height="21px" fill="currentColor">
            <rect x="0" y="4" width="4" height="20" />
            <rect x="7" y="4" width="4" height="12" />
            <rect x="14" y="4" width="4" height="20" />
            <rect x="21" y="4" width="4" height="20" />
            <rect x="28" y="4" width="4" height="20" />
            <rect x="7" y="20" width="11" height="4" />
        </svg>
        <Box textAlign="left" lineHeight="1.1">
            <Text fontSize="8px" fontWeight="700" color="white" textTransform="uppercase" letterSpacing="0.02em" fontFamily="'Inter', sans-serif">Massachusetts<br />Institute of<br />Technology</Text>
        </Box>
    </Flex>
);

const JohnsHopkinsLogo = () => (
    <Flex alignItems="center" gap="8px" opacity={0.4} _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
        <svg viewBox="0 0 24 26" width="20px" height="22px" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M 12 2 C 17 2 21 4 21 11 C 21 18 16 22 12 24 C 8 22 3 18 3 11 C 3 4 7 2 12 2 Z" strokeWidth="1.8" />
            <path d="M 6 10 H 18 M 12 6 V 18 M 8 15 H 16" opacity={0.7} />
        </svg>
        <Box textAlign="left" lineHeight="1">
            <Text fontSize="11px" fontWeight="700" letterSpacing="0.05em" color="white" fontFamily="'Times New Roman', serif">JOHNS HOPKINS</Text>
            <Text fontSize="8px" fontWeight="600" letterSpacing="0.15em" color="#94a3b8" textTransform="uppercase" fontFamily="'Inter', sans-serif">University</Text>
        </Box>
    </Flex>
);

const MoffittLogo = () => (
    <Flex alignItems="center" gap="8px" opacity={0.4} _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
        <Box textAlign="left" lineHeight="1">
            <Text fontSize="12px" fontWeight="800" letterSpacing="0.05em" color="white" fontFamily="'Inter', sans-serif">MOFFITT</Text>
            <Text fontSize="7px" fontWeight="700" letterSpacing="0.05em" color="#94a3b8" fontFamily="'Inter', sans-serif">CANCER CENTER</Text>
        </Box>
        <svg viewBox="0 0 24 24" width="20px" height="20px" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="10" />
            <path d="M 6 12 C 9 9, 15 9, 18 12 C 15 15, 9 15, 6 12" />
        </svg>
    </Flex>
);

const UCSFLogo = () => (
    <Flex alignItems="center" gap="8px" opacity={0.4} _hover={{ opacity: 0.8 }} transition="opacity 0.2s">
        <Box textAlign="left" lineHeight="1">
            <Text fontSize="13px" fontWeight="900" letterSpacing="-0.04em" color="white" fontFamily="'Inter', sans-serif">UCSF</Text>
        </Box>
        <Box textAlign="left" lineHeight="1.1" borderLeft="1px solid rgba(255,255,255,0.2)" pl="8px">
            <Text fontSize="8px" fontWeight="500" color="#94a3b8" fontFamily="'Inter', sans-serif">University of California<br />San Francisco</Text>
        </Box>
    </Flex>
);

export default function LandingPage() {
    const theme = useTheme();
    return (
        <Box
            minHeight="auto"
            overflow={{ base: 'visible', md: 'hidden' }}
            position="relative"
            background={theme.colors.primary.main}
            color="white"
        >
            <Box
                position="absolute"
                inset={0}
                pointerEvents="none"
                opacity={0.6}
                background="radial-gradient(circle at 100% 50%, rgba(45, 55, 72, 0.15) 0%, transparent 50%), radial-gradient(circle at 0% 0%, rgba(255, 255, 255, 0.8) 0%, transparent 60%)"
            />

            <Container maxW="1536px" position="relative" py={{ base: "12px", md: "16px" }} pb={{ base: "48px", md: "16px" }}>
                <Flex
                    direction="column"
                    px={{ base: "16px", md: "32px", lg: "40px", xl: "48px" }}
                    // gap={{ base: "20px", md: "24px" }}
                >
                    <Flex
                        alignItems="center"
                        justifyContent="space-between"
                        gap="16px"
                        py="8px"
                    >
                        <Flex alignItems="center" gap="11.2px" minWidth={0}>
                            <Image
                                src={logo}
                                alt="Brainlife"
                                w="34px"
                                h="34px"
                                objectFit="contain"
                            />
                            <Flex alignItems="center" gap="8px" minWidth={0}>
                                <Text fontWeight={800} letterSpacing="-0.03em" fontSize="22px">
                                    Brainlife
                                </Text>
                            </Flex>
                        </Flex>

                        <Button
                            onClick={redirectToBrainlifeLogin}
                            bg="white"
                            color="primary.900"
                            px="17.6px"
                            py="6px"
                            borderRadius="6px"
                            fontWeight={600}
                            fontSize="13px"
                            letterSpacing="-0.01em"
                            border="1px solid rgba(15, 23, 42, 0.08)"
                            _hover={{
                                bg: '#f8fafc',
                                borderColor: 'rgba(15, 23, 42, 0.15)',
                                boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                            }}
                            boxShadow="0 1px 2px rgba(15, 23, 42, 0.04)"
                            textTransform="none"
                            ml="auto"
                        >
                            Sign in
                        </Button>
                    </Flex>

                    <Flex
                        direction={{ base: 'column', lg: 'row' }}
                        gap={{ base: "32px", lg: "28px" }}
                        alignItems="stretch"
                    >
                        <Box
                            flex="1 1 0%"
                            minWidth={0}
                            pt={{ base: "8px", lg: "48px" }}
                            pb={{ base: "16px", lg: "48px" }}
                        >
                              <Box
                                  display="inline-flex"
                                  alignItems="center"
                                  px="14px"
                                  py="6px"
                                  borderRadius="full"
                                  bg="rgba(255, 255, 255, 0.05)"
                                  border="1px solid rgba(255, 255, 255, 0.1)"
                                  color="#cbd5e1"
                                  fontSize="11px"
                                  fontWeight="600"
                                  letterSpacing="0.08em"
                                  textTransform="uppercase"
                                  fontFamily="'Inter', sans-serif"
                              >
                                  Open-Source, Reproducible Research Platform
                              </Box>

                              <Heading
                                  as="h1"
                                  mt="28px"
                                  fontSize={{ base: '2.4rem', sm: '3.4rem', md: '4.2rem' }}
                                  lineHeight="1.05"
                                  fontWeight={800}
                                  letterSpacing="-0.03em"
                                  maxW="720px"
                                  color="white"
                                  fontFamily="'Inter', sans-serif"
                              >
                                  From raw MRI to <br />
                                  <Text as="span" color="#60a5fa">
                                      publishable
                                  </Text> <br />
                                  <Text as="span" color="#60a5fa">
                                      brain insights
                                  </Text>
                              </Heading>

                              <Text
                                  mt="24px"
                                  maxW="540px"
                                  fontSize={{ base: "16px", md: "18px" }}
                                  lineHeight="1.6"
                                  color="#94a3b8"
                                  fontWeight={450}
                                  fontFamily="'Inter', sans-serif"
                              >
                                  Build, execute, and share neuroimaging pipelines that transform MRI datasets into publishable connectomes with complete provenance tracking.
                              </Text>

                              <Stack spacing="16px" mt="32px" color="#cbd5e1" fontFamily="'Inter', sans-serif">
                                  <Flex alignItems="center" gap="12px">
                                      <Icon as={Lock} w="18px" h="18px" color="#60a5fa" />
                                      <Text fontSize="15px" fontWeight={500}>Open-source and transparent</Text>
                                  </Flex>
                                  <Flex alignItems="center" gap="12px">
                                      <Icon as={Shield} w="18px" h="18px" color="#60a5fa" />
                                      <Text fontSize="15px" fontWeight={500}>Reproducible and versioned</Text>
                                  </Flex>
                                  <Flex alignItems="center" gap="12px">
                                      <Icon as={Users} w="18px" h="18px" color="#60a5fa" />
                                      <Text fontSize="15px" fontWeight={500}>Built for research. Shared with the world.</Text>
                                  </Flex>
                              </Stack>

                              <Stack direction={{ base: 'column', sm: 'row' }} spacing="16px" mt="36px" alignItems={{ base: 'stretch', sm: 'center' }}>
                                  <Button
                                      size="lg"
                                      onClick={redirectToBrainlifeLogin}
                                      rightIcon={<ArrowRight size={18} />}
                                      px="32px"
                                      py="26px"
                                      borderRadius="8px"
                                      bgGradient="linear(to-r, #3b82f6, #1d4ed8)"
                                      color="white"
                                      fontSize="16px"
                                      fontWeight={600}
                                      boxShadow="0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(37, 99, 235, 0.2)"
                                      textTransform="none"
                                      transition="all 0.2s ease"
                                      fontFamily="'Inter', sans-serif"
                                      _hover={{
                                          bgGradient: "linear(to-r, #2563eb, #1e40af)",
                                          transform: 'translateY(-1.5px)',
                                          boxShadow: '0 4px 16px rgba(37, 99, 235, 0.4)',
                                      }}
                                  >
                                      Sign In
                                  </Button>
                                  <Button
                                      size="lg"
                                      variant="ghost"
                                      onClick={redirectToBrainlifeLogin}
                                      px="24px"
                                      py="26px"
                                      color="#94a3b8"
                                      fontSize="16px"
                                      fontWeight={500}
                                      textTransform="none"
                                      transition="all 0.2s ease"
                                      fontFamily="'Inter', sans-serif"
                                      _hover={{
                                          bg: 'rgba(255, 255, 255, 0.05)',
                                          color: 'white',
                                      }}
                                  >
                                      Documentation
                                  </Button>
                              </Stack>
                              <Text fontSize="12px" color="#94a3b8" fontWeight={500} mt="12px" pl="4px" fontFamily="'Inter', sans-serif">
                                  Free for academic research labs
                              </Text>

                          
                        </Box>

                        <Box
                            flex="1.2 1 0%"
                            minWidth={0}
                            position="relative"
                            minH={{ base: 'auto', md: '820px' }}
                            display="flex"
                            flexDirection="column"
                        >
                            {/* Window Workspace Canvas */}
                            <Box position="relative" flex={1} minH="778px" overflow="visible">
                                <Box
                                    position="absolute"
                                    inset={0}
                                    // background="radial-gradient(circle at 58% 40%, rgba(255,255,255,0.45), transparent 10%), radial-gradient(circle at 64% 54%, rgba(84,134,255,0.16), transparent 20%), radial-gradient(circle at 72% 68%, rgba(165,120,255,0.14), transparent 22%), radial-gradient(circle at 50% 72%, rgba(77,200,154,0.08), transparent 24%)"
                                    pointerEvents="none"
                                />

                                <Flex
                                    direction="column"
                                    alignItems="center"
                                    position={{ base: 'relative', md: 'absolute' }}
                                    left={{ md: '-95px' }}
                                    top={{ md: '24px' }}
                                    zIndex={5}
                                    w={{ base: '100%', md: '506px' }}
                                    gap="24px"
                                >
                                    {/* MRI Tiles */}
                                    <Flex
                                        gap={{ base: '10px', md: '11px' }}
                                        justifyContent="center"
                                        flexWrap="wrap"
                                        px={{ base: '16px', md: '0px' }}
                                    >
                                        {mriTiles.map((tile) => (
                                            <Box
                                                key={tile.label}
                                                w={{ base: '78px', md: '111px' }}
                                                h={{ base: '100px', md: '139px' }}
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
                                                border="1px solid rgba(255,255,255,0.1)"
                                                boxShadow="0 20px 40px rgba(0,0,0,0.25)"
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

                                    {/* Pipeline Diagram */}
                                    <Box w="100%" px={{ base: '16px', md: '0px' }}>
                                        <PipelineDiagram />
                                    </Box>
                                </Flex>

                                <Box display={{ base: 'none', md: 'block' }}>
                                    <BrainOverlay />
                                </Box>

                                
                            </Box>
                        </Box>
                    </Flex>

                    {/* Trusted Institutions Banner */}
                    <Box
                        // mt={{ base: "48px", lg: "64px" }}
                        mb="16px"
                        p={{ base: "20px 24px", md: "24px 32px" }}
                        borderRadius="16px"
                        // bg="rgba(15, 23, 42, 0.25)"
                        border="1px solid rgba(255, 255, 255, 0.06)"
                        backdropFilter="blur(8px)"
                    >
                        <Flex
                            direction="column"
                            gap="18px"
                        >
                            {/* Heading with border line */}
                            <Flex alignItems="center" gap="16px">
                                <Text
                                    fontSize="10px"
                                    fontWeight="700"
                                    letterSpacing="0.1em"
                                    color="rgba(255, 255, 255, 0.4)"
                                    textTransform="uppercase"
                                    fontFamily="'Inter', sans-serif"
                                    flexShrink={0}
                                >
                                    Trusted by leading research institutions
                                </Text>
                                <Box flex={1} h="1px" bg="rgba(255, 255, 255, 0.08)" />
                            </Flex>

                            {/* Logos grid/flex */}
                            <Flex
                                wrap="wrap"
                                justify="space-between"
                                align="center"
                                gap={{ base: "24px", md: "32px", lg: "16px" }}
                                py="4px"
                            >
                                <NIHLogo />
                                <StanfordLogo />
                                <MITLogo />
                                <JohnsHopkinsLogo />
                                <MoffittLogo />
                                <UCSFLogo />
                            </Flex>
                        </Flex>
                    </Box>
                </Flex>
            </Container>
        </Box>
    );
}
