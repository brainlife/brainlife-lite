// src/features/Landing/LandingPage.tsx

import AppRoutesStyles from '@/AppRoutes.styles';
import { redirectToBrainlifeLogin } from '@/contexts/AuthContext';
import axialScan from '@/assets/landing/axial.jpeg';
import coronalScan from '@/assets/landing/coronal.jpg';
import sagittalScan from '@/assets/landing/sagittal.jpeg';
import tractography from '@/assets/landing/tractography.jpeg';
import logo from '@/assets/logo.svg';
import incfLogo from '@/assets/landing/Incf.png';
import nihLogo from '@/assets/landing/NIH.jpg';
import openNeuroLogo from '@/assets/landing/open_neuro.jpg';
import BrainOverlay from './BrainOverlay';
import PipelineDiagram from './PipelineDiagram';
import { Box, Button, Container, Stack, Typography } from '@mui/material';
import { ArrowRight, Brain, Database, Globe, Users } from 'lucide-react';

const institutionalLogos = [
    {
        name: 'NIH',
        svg: <Box component="img" src={nihLogo} alt="NIH" sx={{ height: 100, width: 'auto', objectFit: 'contain' }} />,
    },
    {
        name: 'INCF',
        svg: (
            <Box component="img" src={incfLogo} alt="INCF" sx={{ height: 100, width: 'auto', objectFit: 'contain' }} />
        ),
    },
    {
        name: 'OpenNeuro',
        svg: (
            <Box
                component="img"
                src={openNeuroLogo}
                alt="OpenNeuro"
                sx={{ height: 100, width: 'auto', objectFit: 'contain' }}
            />
        ),
    },

    // {
    //     name: 'Oxford',
    //     svg: (
    //         <svg width="85" height="24" viewBox="0 0 85 24" fill="currentColor">
    //             <path
    //                 d="M3 4 C3 4, 3 13, 9 17 C15 13, 15 4, 15 4 Z"
    //                 fill="none"
    //                 stroke="currentColor"
    //                 strokeWidth="1.6"
    //                 strokeLinejoin="round"
    //             />
    //             <path d="M6 9 h3 v3 h-3 z M10 9 h3 v3 h-3 z" fill="currentColor" opacity="0.8" />
    //             <circle cx="9" cy="6" r="1" />
    //             <circle cx="6" cy="14" r="1" />
    //             <circle cx="12" cy="14" r="1" />
    //             <text
    //                 x="21"
    //                 y="16.5"
    //                 fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
    //                 fontWeight="700"
    //                 fontSize="12"
    //                 letterSpacing="0.01em"
    //             >
    //                 OXFORD
    //             </text>
    //         </svg>
    //     ),
    // },
];

const stats = [
    { value: '10,000+', label: 'Public Datasets' },
    { value: '50+', label: 'Neuroimaging Apps' },
    { value: '5K+', label: 'Researchers' },
    { value: '50+', label: 'Countries' },
];

const mriTiles = [
    { label: 'MRI', src: axialScan, filter: 'none' },
    { label: 'SAG', src: sagittalScan, filter: 'none' },
    { label: 'COR', src: coronalScan, filter: 'none' },
    { label: 'DWI', src: tractography, filter: 'none' },
];

export default function LandingPage() {
    return (
        <Box
            sx={{
                minHeight: 'auto',
                overflow: { xs: 'visible', md: 'hidden' },
                position: 'relative',
                bgcolor: '#f8fafc',
                background: 'linear-gradient(100deg, #f8fafc 0%, #f1f5f9 50%, rgb(30, 41, 59) 100%)',
                color: '#1e293b',
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    opacity: 0.6,
                    background: `
                        radial-gradient(circle at 100% 50%, rgba(45, 55, 72, 0.15) 0%, transparent 50%),
                        radial-gradient(circle at 0% 0%, rgba(255, 255, 255, 0.8) 0%, transparent 60%)
                    `,
                }}
            />

            <Container maxWidth="xl" sx={{ position: 'relative', py: { xs: 1.5, md: 2 }, pb: { xs: 6, md: 2 } }}>
                <Box
                    sx={{
                        px: AppRoutesStyles.margin,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: { xs: 2.5, md: 3 },
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                            py: 1,
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4, minWidth: 0 }}>
                            <Box
                                component="img"
                                src={logo}
                                alt="Brainlife"
                                sx={{ width: 34, height: 34, flexShrink: 0 }}
                            />
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                <Typography sx={{ fontWeight: 800, letterSpacing: '-0.03em', fontSize: 22 }}>
                                    Brainlife
                                </Typography>
                            </Box>
                        </Box>

                        <Button
                            variant="contained"
                            onClick={redirectToBrainlifeLogin}
                            sx={{
                                bgcolor: '#ffffff',
                                color: '#1e293b',
                                px: 2.2,
                                py: 0.75,
                                borderRadius: '6px',
                                fontWeight: 600,
                                fontSize: 13,
                                letterSpacing: '-0.01em',
                                border: '1px solid rgba(15, 23, 42, 0.08)',
                                '&:hover': {
                                    bgcolor: '#f8fafc',
                                    borderColor: 'rgba(15, 23, 42, 0.15)',
                                    boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                                },
                                boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                                textTransform: 'none',
                                ml: 'auto',
                            }}
                        >
                            Sign in
                        </Button>
                    </Box>

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: { xs: 'column', lg: 'row' },
                            gap: { xs: 4, lg: 3.5 },
                            alignItems: 'stretch',
                        }}
                    >
                        <Box
                            sx={{
                                flex: '1 1 0',
                                minWidth: 0,
                                pt: { xs: 1, lg: 6 },
                                pb: { xs: 2, lg: 6 },
                            }}
                        >
                            <Box
                                sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    px: 2,
                                    py: 0.8,
                                    borderRadius: 999,
                                    bgcolor: 'rgba(95, 123, 255, 0.1)',
                                    border: '1px solid rgba(95, 123, 255, 0.2)',
                                    color: '#5f7bff',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    letterSpacing: '0.08em',
                                    textTransform: 'uppercase',
                                }}
                            >
                                Computational Neuroscience Infrastructure
                            </Box>

                            <Typography
                                component="h1"
                                sx={{
                                    mt: 2.5,
                                    fontSize: { xs: '2.3rem', sm: '3.2rem', md: '3.8rem' },
                                    lineHeight: 1.08,
                                    fontWeight: 800,
                                    letterSpacing: '-0.04em',
                                    maxWidth: 720,
                                    color: '#1e293b',
                                }}
                            >
                                The plateform for <br />
                                <Box component="span" sx={{ color: 'rgb(45,55,72)', opacity: 0.85 }}>
                                    neuroimaging research.
                                </Box>
                            </Typography>

                            <Typography
                                sx={{
                                    mt: 2.4,
                                    maxWidth: 520,
                                    fontSize: { xs: 16, md: 18 },
                                    lineHeight: 1.6,
                                    color: '#475569',
                                    fontWeight: 450,
                                }}
                            >
                                Manage datasets, execute workflows, and track provenance in a single research workspace.
                            </Typography>

                            <Stack direction="row" spacing={1.6} sx={{ mt: 3.2 }}>
                                <Button
                                    size="large"
                                    onClick={redirectToBrainlifeLogin}
                                    endIcon={<ArrowRight size={18} />}
                                    sx={{
                                        px: 3.2,
                                        py: 1.4,
                                        borderRadius: 2,
                                        bgcolor: 'rgb(45,55,72)',
                                        color: '#fff',
                                        fontSize: 15,
                                        fontWeight: 600,
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.05), 0 4px 12px rgba(45,55,72,0.15)',
                                        textTransform: 'none',
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            bgcolor: 'rgb(35,45,62)',
                                            transform: 'translateY(-1px)',
                                            boxShadow: '0 4px 6px rgba(0,0,0,0.05), 0 10px 20px rgba(45,55,72,0.2)',
                                        },
                                    }}
                                >
                                    Launch Workspace
                                </Button>
                            </Stack>

                            <Box sx={{ mt: 5.4 }}>
                                <Typography
                                    sx={{
                                        fontSize: 12,
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                        color: '#64748b',
                                        fontWeight: 700,
                                        mb: 2,
                                    }}
                                >
                                    Trusted by leading neuroscience institutions
                                </Typography>

                                <Box
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: { xs: 4, md: 5.5 },
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    {institutionalLogos.map((item) => (
                                        <Box
                                            key={item.name}
                                            sx={{
                                                color: '#64748b',
                                                display: 'flex',
                                                alignItems: 'center',
                                                opacity: 0.55,
                                                transition: 'all 0.25s ease',
                                                '&:hover': {
                                                    opacity: 0.95,
                                                    color: '#1e293b',
                                                    transform: 'translateY(-1px)',
                                                },
                                            }}
                                        >
                                            {item.svg}
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        </Box>

                        <Box
                            sx={{
                                flex: '1.2 1 0',
                                minWidth: 0,
                                position: 'relative',
                                minHeight: { xs: 'auto', md: 820 },
                                display: 'flex',
                                flexDirection: 'column',
                                gap: { xs: 2, md: 0 },
                                overflow: { xs: 'visible', md: 'hidden' },
                                borderRadius: { xs: 4, md: 6 },
                                pb: { xs: 2, md: 0 },
                            }}
                        >
                            <Box
                                sx={{
                                    position: 'absolute',
                                    inset: 0,
                                    background:
                                        'radial-gradient(circle at 58% 40%, rgba(255,255,255,0.45), transparent 10%), radial-gradient(circle at 64% 54%, rgba(84,134,255,0.16), transparent 20%), radial-gradient(circle at 72% 68%, rgba(165,120,255,0.14), transparent 22%), radial-gradient(circle at 50% 72%, rgba(77,200,154,0.08), transparent 24%)',
                                    pointerEvents: 'none',
                                }}
                            />

                            <Box
                                sx={{
                                    position: 'absolute',
                                    inset: 0,

                                    pointerEvents: 'none',
                                }}
                            />

                            <Box
                                sx={{
                                    position: { xs: 'relative', md: 'absolute' },
                                    left: { md: 24 },
                                    top: { md: 24 },
                                    display: 'flex',
                                    gap: 1,
                                    zIndex: 5,
                                    flexWrap: 'wrap',
                                    justifyContent: { xs: 'center', md: 'flex-start' },
                                    px: { xs: 2, md: 0 },
                                }}
                            >
                                {mriTiles.map((tile) => (
                                    <Box
                                        key={tile.label}
                                        sx={{
                                            width: { xs: 78, md: 92 },
                                            height: { xs: 100, md: 115 },
                                            borderRadius: 2,
                                            bgcolor: '#0f172a',
                                            backgroundImage: `url(${tile.src})`,
                                            backgroundSize: 'cover',
                                            backgroundRepeat: 'no-repeat',
                                            backgroundPosition: 'center',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'flex-end',
                                            alignItems: 'center',
                                            pb: 1.2,
                                            border: '1px solid rgba(255,255,255,0.1)',
                                            boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
                                            position: 'relative',
                                            overflow: 'hidden',
                                            transition: 'transform 0.2s ease, border-color 0.2s ease',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                borderColor: 'rgba(255,255,255,0.25)',
                                            },
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                position: 'absolute',
                                                inset: 0,
                                                background:
                                                    'linear-gradient(to bottom, transparent 60%, rgba(15, 23, 42, 0.9) 100%)',
                                            }}
                                        />
                                        <Typography
                                            sx={{
                                                fontSize: 10,
                                                color: '#ffffff',
                                                fontWeight: 700,
                                                letterSpacing: '0.05em',
                                                zIndex: 2,
                                            }}
                                        >
                                            {tile.label}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>

                            <Box
                                sx={{
                                    position: { xs: 'relative', md: 'absolute' },
                                    left: { md: 24 },
                                    top: { md: 172 },
                                    zIndex: 5,
                                    width: { xs: '100%', md: 300 },
                                    maxWidth: { xs: 340, sm: 420, md: 300 },
                                    mx: { xs: 'auto', md: 0 },
                                    px: { xs: 2, md: 0 },
                                }}
                            >
                                <PipelineDiagram />
                            </Box>

                            <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                                <BrainOverlay />
                            </Box>

                            <Box
                                sx={{
                                    position: { xs: 'relative', md: 'absolute' },
                                    right: { md: 7 },
                                    top: { md: 24 },
                                    width: { xs: '100%', md: 144 },
                                    maxWidth: { xs: 420, md: 144 },
                                    p: 2,
                                    borderRadius: 3,
                                    bgcolor: 'rgba(15, 23, 42, 0.4)',
                                    border: '1px solid rgba(255, 255, 255, 0.08)',
                                    backdropFilter: 'blur(16px)',
                                    color: '#f8fafc',
                                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
                                    zIndex: 5,
                                    mx: { xs: 'auto', md: 0 },
                                }}
                            >
                                {stats.map((item, index) => (
                                    <Box
                                        key={item.label}
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 1.5,
                                            py: 1.25,
                                            borderTop: index === 0 ? 'none' : '1px solid rgba(255, 255, 255, 0.06)',
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                width: 32,
                                                height: 32,
                                                borderRadius: 1,
                                                display: 'grid',
                                                placeItems: 'center',
                                                flexShrink: 0,
                                                color: '#8fb7ff',
                                                bgcolor: 'rgba(143, 183, 255, 0.1)',
                                            }}
                                        >
                                            {item.label === 'Public Datasets' ? (
                                                <Database size={16} />
                                            ) : item.label === 'Neuroimaging Apps' ? (
                                                <Brain size={16} />
                                            ) : item.label === 'Researchers' ? (
                                                <Users size={16} />
                                            ) : (
                                                <Globe size={16} />
                                            )}
                                        </Box>
                                        <Box>
                                            <Typography sx={{ fontSize: 16, fontWeight: 700, color: '#f8fafc' }}>
                                                {item.value}
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    fontSize: 11,
                                                    color: 'rgba(248, 250, 252, 0.7)',
                                                    fontWeight: 500,
                                                }}
                                            >
                                                {item.label}
                                            </Typography>
                                        </Box>
                                    </Box>
                                ))}
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
}
