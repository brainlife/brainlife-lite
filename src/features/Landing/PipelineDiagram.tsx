import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';

type Node = {
    id: string;
    label: string;
    x: number;
    y: number;
};

const nodes: Node[] = [
    { id: 'input', label: 'INPUT DATA', x: 250, y: 40 },

    { id: 'preproc', label: 'Preprocessing', x: 250, y: 110 },

    { id: 'seg', label: 'Segmentation', x: 250, y: 190 },

    { id: 'tract', label: 'Tractography', x: 135, y: 285 },

    { id: 'fmri', label: 'fMRI Analysis', x: 365, y: 285 },

    { id: 'conn', label: 'Connectome', x: 250, y: 380 },

    { id: 'viz', label: 'Visualization', x: 250, y: 475 },
    
     { id: 'parc', label: 'Parcellation', x: 250, y: 575 },
];

const links: Array<[string, string]> = [
    ['input', 'preproc'],
    ['preproc', 'seg'],
    ['seg', 'tract'],
    ['seg', 'fmri'],
    ['tract', 'conn'],
    ['fmri', 'conn'],
    ['conn', 'viz'],
    ['viz', 'parc'],
];

const boxWidth = 180;
const boxHeight = 52;

const nodeAccent: Record<string, string> = {
    preproc: '#94a3b8',
    seg: '#64748b',
    conn: '#475569',

    tract: '#64748b',
    viz: 'rgb(45,55,72)',

    fmri: '#64748b',
};

function pathBetween(a: Node, b: Node) {
    const y1 = a.y + boxHeight / 2;
    const y2 = b.y - boxHeight / 2;

    const midY = y1 + (y2 - y1) / 2;

    return `
        M ${a.x} ${y1}
        L ${a.x} ${midY}
        L ${b.x} ${midY}
        L ${b.x} ${y2}
    `;
}

export default function PipelineDiagram() {
    const pathRefs = useRef<Array<SVGPathElement | null>>([]);
    const dotRefs = useRef<Array<SVGCircleElement | null>>([]);
    const entryPathRef = useRef<SVGPathElement | null>(null);
    const entryDotRefs = useRef<Array<SVGCircleElement | null>>([]);
    const sourcePathRefs = useRef<Array<SVGPathElement | null>>([]);
    const sourceDotRefs = useRef<Array<SVGCircleElement | null>>([]);

    useEffect(() => {
        const anims: number[] = [];

        pathRefs.current.forEach((path, index) => {
            const dot = dotRefs.current[index];

            if (!path || !dot) return;

            const len = path.getTotalLength();
            const duration = 2600 + index * 200;

            const animate = (start: number) => {
                const loop = (now: number) => {
                    const t = ((now - start) % duration) / duration;

                    const point = path.getPointAtLength(t * len);

                    dot.setAttribute('cx', `${point.x}`);
                    dot.setAttribute('cy', `${point.y}`);

                    anims[index] = requestAnimationFrame(loop);
                };

                anims[index] = requestAnimationFrame(loop);
            };

            animate(performance.now());
        });

        const entryPath = entryPathRef.current;
        entryDotRefs.current.forEach((dot, index) => {
            if (!entryPath || !dot) return;

            const len = entryPath.getTotalLength();
            const duration = 1800 + index * 220;
            const start = performance.now() + index * 240;

            const loop = (now: number) => {
                const t = ((now - start) % duration) / duration;
                const point = entryPath.getPointAtLength(t * len);

                dot.setAttribute('cx', `${point.x}`);
                dot.setAttribute('cy', `${point.y}`);

                anims[index + 100] = requestAnimationFrame(loop);
            };

            anims[index + 100] = requestAnimationFrame(loop);
        });

        sourcePathRefs.current.forEach((path, index) => {
            const dot = sourceDotRefs.current[index];

            if (!path || !dot) return;

            const len = path.getTotalLength();
            const duration = 1500 + index * 180;
            const start = performance.now() + index * 180;

            const loop = (now: number) => {
                const t = ((now - start) % duration) / duration;
                const point = path.getPointAtLength(t * len);

                dot.setAttribute('cx', `${point.x}`);
                dot.setAttribute('cy', `${point.y}`);

                anims[index + 200] = requestAnimationFrame(loop);
            };

            anims[index + 200] = requestAnimationFrame(loop);
        });

        return () => {
            anims.forEach(cancelAnimationFrame);
        };
    }, []);

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 560,
                mx: 'auto',
                borderRadius: 4,
                overflow: 'hidden',
            }}
        >
            <svg viewBox="0 0 500 660" width="100%" height="auto" preserveAspectRatio="xMidYMid meet">
                <defs>
                    <filter id="sourceGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="2.5" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>

                    <filter id="cardGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="8" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>

                    <linearGradient id="glassFill" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.10)" />
                        <stop offset="100%" stopColor="rgba(255,255,255,0.03)" />
                    </linearGradient>
                </defs>

                {/* visible source flow from MRI tiles into the input node */}
                {[
                    { x: 155, color: '#94a3b8' },
                    { x: 210, color: '#94a3b8' },
                    { x: 290, color: '#94a3b8' },
                    { x: 345, color: '#94a3b8' },
                ].map((lane, index) => (
                    <g key={`source-lane-${index}`}>
                        <path
                            ref={(el) => {
                                sourcePathRefs.current[index] = el;
                            }}
                            d={`M ${lane.x} 4 C ${lane.x} 14, 250 14, 250 30`}
                            fill="none"
                            stroke={lane.color}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeDasharray="2 4"
                            opacity="0.4"
                        />
                        <circle cx={lane.x} cy={4} r="3" fill={lane.color} opacity="0.6" />
                        <circle
                            ref={(el) => {
                                sourceDotRefs.current[index] = el;
                            }}
                            r="2.5"
                            fill="#94a3b8"
                            opacity="0.8"
                        />
                    </g>
                ))}

                <path
                    ref={(el) => {
                        entryPathRef.current = el;
                    }}
                    d="M 250 4 C 250 14, 250 20, 250 30"
                    fill="none"
                    stroke="#94a3b8"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeDasharray="2 4"
                    opacity="0.5"
                />

                {Array.from({ length: 3 }).map((_, index) => (
                    <circle
                        key={`entry-dot-${index}`}
                        ref={(el) => {
                            entryDotRefs.current[index] = el;
                        }}
                        r="3"
                        fill="#64748b"
                        opacity="0.8"
                    />
                ))}

                {/* background network */}
                {Array.from({ length: 60 }).map((_, i) => {
                    const x = ((i * 77) % 500) + 10;
                    const y = ((i * 91) % 660) + 10;

                    return <circle key={i} cx={x} cy={y} r={1.6} fill="#8BD3FF" opacity={0.28} />;
                })}

                {/* links */}
                {links.map(([fromId, toId], index) => {
                    const a = nodes.find((n) => n.id === fromId)!;
                    const b = nodes.find((n) => n.id === toId)!;

                    const d = pathBetween(a, b);

                    let color = '#94a3b8';

                    return (
                        <g key={index}>
                            <path
                                ref={(el) => {
                                    pathRefs.current[index] = el;
                                }}
                                d={d}
                                fill="none"
                                stroke={color}
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                opacity={0.3}
                            />

                            <circle
                                ref={(el) => {
                                    dotRefs.current[index] = el;
                                }}
                                r="2.5"
                                fill={color}
                                opacity={0.6}
                            />
                        </g>
                    );
                })}

                {/* nodes */}
                {nodes.map((node) => {
                    if (node.id === 'input') {
                        return (
                            <g key={node.id} transform={`translate(${node.x - 60}, ${node.y - 12})`}>
                                <rect
                                    width={120}
                                    height={24}
                                    rx={12}
                                    fill="rgba(45, 55, 72, 0.6)"
                                    stroke="rgba(255, 255, 255, 0.4)"
                                    strokeWidth="1.5"
                                    strokeDasharray="4 3"
                                />
                                <text
                                    x={60}
                                    y={16}
                                    textAnchor="middle"
                                    fontSize="10"
                                    fontWeight="800"
                                    letterSpacing="0.15em"
                                    fill="#334155"
                                    opacity="0.9"
                                    fontFamily="Inter, sans-serif"
                                >
                                    {node.label}
                                </text>
                            </g>
                        );
                    }

                    const accent = nodeAccent[node.id];

                    return (
                        <g key={node.id} transform={`translate(${node.x - boxWidth / 2}, ${node.y - boxHeight / 2})`}>
                            {/* subtle glass card */}
                            <rect
                                width={boxWidth}
                                height={boxHeight}
                                rx={10}
                                fill="rgba(255, 255, 255, 0.08)"
                                stroke="rgba(255, 255, 255, 0.35)"
                                strokeWidth="1.5"
                            />

                            {/* left icon container */}
                            <g transform="translate(18, 26)">
                                <circle r="12" fill="rgba(255,255,255,0.05)" />
                                {node.id === 'preproc' && (
                                    <path d="M-5,-5 L5,-5 L5,5 L-5,5 Z" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                                {node.id === 'seg' && (
                                    <path d="M0,-6 A6,6 0 1,1 0,6 A6,6 0 1,1 0,-6" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                                {node.id === 'tract' && (
                                    <path d="M-5,5 L0,-5 L5,5" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                                {node.id === 'fmri' && (
                                    <path d="M-6,0 L-2,0 L1,-5 L3,5 L5,0 L7,0" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                                {node.id === 'conn' && (
                                    <path d="M-4,-4 L4,4 M-4,4 L4,-4" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                                {node.id === 'viz' && (
                                    <path d="M-5,-3 L0,4 L5,-3" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                                {node.id === 'parc' && (
                                    <path d="M-4,-4 H4 V4 H-4 Z M-4,0 H4 M0,-4 V4" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" />
                                )}
                            </g>

                            {/* label */}
                            <text
                                x={boxWidth / 2}
                                y={boxHeight / 2 + 5}
                                textAnchor="middle"
                                fill="#334155"
                                fontSize="14"
                                fontWeight="500"
                                letterSpacing="0.02em"
                                fontFamily="Inter, sans-serif"
                            >
                                {node.label}
                            </text>

                            {/* right checkmark */}
                            <g transform={`translate(${boxWidth - 22}, 26)`}>
                                <circle r="8" fill="#52c41a" opacity="0.9" />
                                <path
                                    d="M-3,0 L-1,2 L3,-2"
                                    fill="none"
                                    stroke="#fff"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </g>
                        </g>
                    );
                })}
            </svg>
        </Box>
    );
}
