import { redirectToBrainlifeLogin } from '@/contexts/AuthContext';
import neuroplatformImage from '@/assets/landing/neuroplatform.png';
import brainOutlineImage from '@/assets/landing/c0582597-800px-wm-removebg-preview.png';
import logo from '@/assets/logo.svg';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { BarChart3, Brain, ShieldCheck, Users } from 'lucide-react';

const featureCards = [
    { icon: Brain, title: 'Advanced Imaging AI' },
    { icon: ShieldCheck, title: 'Secure & Compliant' },
    { icon: Users, title: 'Collaborative Workflows' },
    { icon: BarChart3, title: 'Scalable Insights' },
];

export default function LandingPage() {
    return (
        <Box
            sx={{
                minHeight: '100vh',
                overflow: 'hidden',
                position: 'relative',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    opacity: 0.45,
                    background: `
                        radial-gradient(circle at 50% 50%, rgba(45, 55, 72, 0.2) 0%, transparent 18%),
                        radial-gradient(circle at 0% 0%, rgba(255, 255, 255, 0.05) 0%, transparent 35%),
                        linear-gradient(180deg, transparent 72%, rgba(0, 0, 0, 0.14) 100%)
                    `,
                }}
            />

            <Box
                sx={{
                    position: 'absolute',
                    inset: 'auto 0 0',
                    height: { xs: 120, md: 220 },
                    pointerEvents: 'none',
                    background:
                        'radial-gradient(ellipse at center, rgba(45, 55, 72, 0.28) 0%, rgba(223, 234, 237, 0.1) 30%, transparent 72%)',
                    filter: 'blur(16px)',
                    opacity: 0.55,
                }}
            />

            <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 2, md: 2.5 }, pb: { xs: 4, md: 2 } }}>
                <Box
                    sx={{
                        px: { xs: 0, md: 1 },
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2.5,
                            py: 1.25,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4, minWidth: 0 }}>
                            <Box
                                component="img"
                                src={logo}
                                alt="Brainlife"
                                sx={{
                                    width: 44,
                                    height: 44,
                                    flexShrink: 0,
                                    filter: 'drop-shadow(0 0 120px rgba(223, 234, 237, 0.22))',
                                }}
                            />
                            <Typography
                                sx={{ fontWeight: 800, letterSpacing: '-0.03em', fontSize: 22, color: '#f8fafc' }}
                            >
                                Brainlife
                            </Typography>
                        </Box>

                        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                            <Button
                                onClick={redirectToBrainlifeLogin}
                                sx={{
                                    color: 'rgba(248,250,252,0.82)',
                                    fontSize: 14,
                                    fontWeight: 500,
                                    textTransform: 'none',
                                    px: 1,
                                    minWidth: 0,
                                    '&:hover': { bgcolor: 'transparent', color: '#ffffff' },
                                }}
                            >
                                Log in
                            </Button>
                        </Stack>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', lg: 'row' },
                            gap: { xs: 3.5, lg: 2 },
                            alignItems: { xs: 'stretch', lg: 'center' },
                            minHeight: { xs: 'auto', lg: 620 },
                        }}
                    >
                        <Box
                            sx={{
                                flex: '1 1 0',
                                minWidth: 0,
                                pt: { xs: 1, lg: 4 },
                                pb: { xs: 1, lg: 6 },
                                mt: { xs: -20, lg: -20 },
                            }}
                        >
                            <Typography
                                component="div"
                                sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    px: 1.8,
                                    py: 0.8,
                                    borderRadius: 999,
                                    bgcolor: 'rgba(45, 55, 72, 0.15)',
                                    border: '1px solid rgba(223, 234, 237, 0.28)',
                                    color: '#dfeaed',
                                    fontSize: 11,
                                    fontWeight: 800,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                    fontFamily: "'Work Sans', sans-serif",
                                }}
                            >
                                AI-powered neuroimaging
                            </Typography>

                            <Typography
                                component="h1"
                                sx={{
                                    mt: 2.2,
                                    fontSize: { xs: '2.6rem', sm: '3.8rem', md: '4.4rem' },
                                    lineHeight: 1.02,
                                    fontWeight: 800,
                                    letterSpacing: '-0.05em',
                                    maxWidth: 680,
                                    color: '#f8fafc',
                                }}
                            >
                                Smarter Insights <br />
                                Better{' '}
                                <Box component="span" sx={{ color: '#F5F5F5' }}>
                                    Outcomes.
                                </Box>
                            </Typography>

                            <Typography
                                sx={{
                                    mt: 2.3,
                                    maxWidth: 520,
                                    fontSize: { xs: 16, md: 18 },
                                    lineHeight: 1.65,
                                    color: 'rgba(226, 232, 240, 0.72)',
                                    fontWeight: 400,
                                }}
                            >
                                Brainlife is the all-in-one platform for advanced neuroimaging analysis, collaboration,
                                and clinical research.
                            </Typography>

                            <Stack direction="row" spacing={1.6} sx={{ mt: 3.2, flexWrap: 'wrap' }}>
                                <Button
                                    size="large"
                                    onClick={redirectToBrainlifeLogin}
                                    sx={{
                                        px: 3.2,
                                        py: 1.4,
                                        borderRadius: 2,
                                        bgcolor: '#f8fafc',
                                        color: 'primary.main',
                                        fontSize: 15,
                                        fontWeight: 700,
                                        textTransform: 'none',
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            bgcolor: '#edf2f7',
                                        },
                                    }}
                                >
                                    Launch Workspace
                                </Button>

                                <Button
                                    size="large"
                                    component="a"
                                    href="https://brainlife.io/docs/"
                                    target="_blank"
                                    rel="noreferrer"
                                    sx={{
                                        px: 3.2,
                                        py: 1.4,
                                        borderRadius: 2,
                                        bgcolor: 'transparent',
                                        color: '#f8fafc',
                                        fontSize: 15,
                                        fontWeight: 600,
                                        border: '1px solid rgba(223, 234, 237, 0.34)',
                                        textTransform: 'none',
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            bgcolor: 'rgba(255,255,255,0.04)',
                                            borderColor: 'rgba(223, 234, 237, 0.55)',
                                        },
                                    }}
                                >
                                    View Documentation
                                </Button>
                            </Stack>
                            <Box sx={{ mt: 2, display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                                <Stack direction="row" spacing={4} sx={{ mt: 0, alignItems: 'center' }}>
                                    <Box>
                                        <Typography sx={{ fontWeight: 800, fontSize: 16 }}>500+</Typography>
                                        <Typography sx={{ fontSize: 12, color: 'rgba(226,232,240,0.7)' }}>
                                            Research Labs
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontWeight: 800, fontSize: 16 }}>120k+</Typography>
                                        <Typography sx={{ fontSize: 12, color: 'rgba(226,232,240,0.7)' }}>
                                            Datasets
                                        </Typography>
                                    </Box>
                                    <Box>
                                        <Typography sx={{ fontWeight: 800, fontSize: 16 }}>3M+</Typography>
                                        <Typography sx={{ fontSize: 12, color: 'rgba(226,232,240,0.7)' }}>
                                            Processing Jobs
                                        </Typography>
                                    </Box>
                                </Stack>
                            </Box>
                            <Box
                                sx={{
                                    display: 'grid',
                                    gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' },
                                    gap: { xs: 0, md: 0 },
                                    mt: 3.2,
                                    width: { xs: '100%', md: '95%' },
                                    position: 'relative',
                                    zIndex: 2,
                                }}
                            >
                                {featureCards.map((item, index) => {
                                    const Icon = item.icon;

                                    return (
                                        <Box
                                            key={item.title}
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'flex-start',
                                                gap: 1,
                                                px: { xs: 1, md: 1 },
                                                py: { xs: 1.5, md: 0 },
                                                width: { xs: '100%', md: '90%' },
                                                borderLeft:
                                                    index === 0
                                                        ? 'none'
                                                        : { xs: 'none', md: '1px solid rgba(223, 234, 237, 0.12)' },
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    width: 32,
                                                    height: 32,
                                                    color: '#5ca3ff',
                                                    display: 'grid',
                                                    placeItems: 'center',
                                                    
                                                }}
                                            >
                                                <Icon size={18} />
                                            </Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 14,
                                                    lineHeight: 1.3,
                                                    fontWeight: 400,
                                                    color: 'rgba(248, 250, 252, 0.9)',
                                                    maxWidth: 130,
                                                }}
                                            >
                                                {item.title}
                                            </Typography>
                                        </Box>
                                    );
                                })}
                            </Box>
                        </Box>

                        <Box
                            sx={{
                                flex: '1.2 1 0',
                                minWidth: 0,
                                position: 'relative',
                                minHeight: { xs: 420, md: 700 },
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                overflow: 'visible',
                            }}
                        >
                            {/* Blue glow behind devices */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    right: { xs: 0, md: '10%' },
                                    top: { xs: 48, md: 76 },
                                    width: { xs: '82%', md: '72%' },
                                    height: { xs: 240, md: 560 },
                                    borderRadius: '50%',
                                    background:
                                        'radial-gradient(circle at center, rgba(59,130,246,0.12), transparent 70%)',
                                    filter: 'blur(36px)',
                                    zIndex: 1,
                                    transform: { xs: 'none', md: 'translateX(-12%)' },
                                }}
                            />

                            {/* Subtle brain outline */}
                            <Box
                                component="img"
                                src={brainOutlineImage}
                                alt="Subtle brain outline"
                                sx={{
                                    position: 'absolute',
                                    right: { xs: 0, md: '70%' },
                                    top: { xs: 56, md: 52 },
                                    width: { xs: '58%', md: '52%' },
                                    height: '50%',
                                    zIndex: 1,
                                    opacity: 0.08,
                                    filter: 'blur(0.2px)',
                                    transform: { xs: 'none', md: 'translateX(-8%)' },
                                }}
                            ></Box>

                            {/* Device mockup (image) */}
                            <Box
                                sx={{
                                    position: 'absolute',
                                    right: { xs: 0, md: 25 },
                                    top: { xs: 24, md: 44 },
                                    width: { xs: '100%', md: '100%' },
                                    height: { xs: 420, md: 550 },
                                    overflow: 'hidden',
                                    zIndex: 3,
                                    // borderRadius: { xs: 4, md: 4 },
                                    transform: { xs: 'none', md: 'translateX(-14%) scale(1.24)' },
                                    transformOrigin: 'center left',
                                }}
                            >
                                <Box
                                    component="img"
                                    src={neuroplatformImage}
                                    alt="Brainlife platform preview"
                                    sx={{
                                        display: 'block',
                                        width: '100%',
                                        objectFit: 'cover',
                                        objectPosition: 'center top',
                                    }}
                                />
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
}
