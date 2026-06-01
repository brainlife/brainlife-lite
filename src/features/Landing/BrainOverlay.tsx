// src/features/Landing/BrainOverlay.tsx

import React, { useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import brainImg from '@/assets/landing/brain.png';

export default function BrainOverlay() {
    const processedFromHook = useRemoveBackground(brainImg, 100);

    const mvX = useMotionValue(0);
    const mvY = useMotionValue(0);
    const tx = useTransform(mvX, (v) => `${v * 0.02}px`);
    const ty = useTransform(mvY, (v) => `${v * 0.02}px`);

    function handleMouse(e: React.MouseEvent<HTMLDivElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        mvX.set(x);
        mvY.set(y);
    }

    const dots = useMemo(
        () =>
            Array.from({ length: 12 }).map((_, i) => ({
                id: i,
                left: 18 + i * 7,
                top: 12 + (i % 3) * 6,
                size: i % 4 === 0 ? 10 : 6,
                delay: (i % 5) * 0.6,
                color: i % 3 === 0 ? 'rgba(141,186,255,0.9)' : i % 3 === 1 ? 'rgba(120,170,230,0.75)' : '#a684ff',
            })),
        []
    );

    return (
        <Box
            onMouseMove={handleMouse}
            sx={{
                position: 'absolute',
                left: { xs: '65%', md: '62%' },
                top: { xs: '55%', md: '50%' },
                transform: 'translate(-50%, -50%)',
                width: { xs: 320, sm: 400, md: 560 },
                zIndex: 3,
                pointerEvents: 'auto',
                userSelect: 'none',
            }}
        >
            <motion.div
                style={{
                    x: tx,
                    y: ty,
                    width: '100%',
                    position: 'relative',
                    zIndex: 3,
                }}
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
            >
                <Box
                    component="img"
                    src={processedFromHook ?? brainImg}
                    alt="Brain visualization"
                    sx={{
                        width: '100%',
                        height: 'auto',
                        display: 'block',
                        filter: 'drop-shadow(0 20px 40px rgba(15, 23, 42, 0.12))',
                        opacity: 0.98,
                    }}
                />
            </motion.div>

            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 1,
                }}
            >
                {/* subtle atmospheric glow, much reduced */}
                <Box
                    sx={{
                        position: 'absolute',
                        left: '50%',
                        top: '50%',
                        transform: 'translate(-50%,-50%)',
                        width: '140%',
                        height: '140%',
                        background: 'radial-gradient(circle at 50% 50%, rgba(45, 55, 72, 0.03) 0%, transparent 60%)',
                        filter: 'blur(40px)',
                    }}
                />

                {dots.map((d) => (
                    <Box
                        key={d.id}
                        sx={{
                            position: 'absolute',
                            left: `${d.left}%`,
                            top: `${d.top}%`,
                            width: d.size / 2,
                            height: d.size / 2,
                            borderRadius: '50%',
                            bgcolor: 'rgba(45, 55, 72, 0.4)',
                            opacity: 0.6,
                            '@keyframes floatData': {
                                '0%': { transform: 'translate(0, 0)', opacity: 0.4 },
                                '50%': { transform: 'translate(4px, -6px)', opacity: 0.8 },
                                '100%': { transform: 'translate(0, 0)', opacity: 0.4 },
                            },
                            animation: `floatData 8s ${d.delay}s ease-in-out infinite`,
                        }}
                    />
                ))}
            </Box>
        </Box>
    );
}

// Client-side background removal using the top-left pixel as the background sample.
function useRemoveBackground(src: string, threshold = 90) {
    const [result, setResult] = useState<string | null>(null);

    useEffect(() => {
        let canceled = false;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = src;

        img.onload = () => {
            if (canceled) return;

            try {
                const w = img.naturalWidth || img.width;
                const h = img.naturalHeight || img.height;

                const canvas = document.createElement('canvas');
                canvas.width = w;
                canvas.height = h;

                const ctx = canvas.getContext('2d');
                if (!ctx) return;

                ctx.drawImage(img, 0, 0, w, h);
                const imageData = ctx.getImageData(0, 0, w, h);
                const data = imageData.data;

                const r0 = data[0];
                const g0 = data[1];
                const b0 = data[2];

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];
                    const dist = Math.sqrt((r - r0) * (r - r0) + (g - g0) * (g - g0) + (b - b0) * (b - b0));

                    if (dist < threshold) {
                        data[i + 3] = 0;
                    }
                }

                ctx.putImageData(imageData, 0, 0);
                setResult(canvas.toDataURL('image/png'));
            } catch {
                setResult(null);
            }
        };

        img.onerror = () => setResult(null);

        return () => {
            canceled = true;
        };
    }, [src, threshold]);

    return result;
}
