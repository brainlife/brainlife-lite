import { Tooltip } from '@mui/material';
import {
    DotBoxStats,
    PLOT_BOTTOM,
    PLOT_LEFT,
    PLOT_TOP,
    dotOffset,
    hasBox,
    isOutlier,
    meanDiamondPath,
    plotGeometry,
} from './DotBoxPlot.helpers';

export type DotBoxColumn = {
    id: string;
    stats?: DotBoxStats;
    meanTitle: string;
    dotTitle: (point: { caseId: string; value: number }, outlier: boolean) => string;
};

export default function DotBoxPlot({
    width,
    columns,
    color,
    axisLabel,
    ariaLabel,
    description,
}: {
    width: number;
    columns: DotBoxColumn[];
    color: string;
    axisLabel: string;
    ariaLabel: string;
    description: string;
}) {
    const { right, slot, boxWidth, y } = plotGeometry(width, columns.length);
    return (
        <svg
            width="100%"
            height={275}
            viewBox={`0 0 ${width} 275`}
            role="img"
            aria-label={ariaLabel}
            style={{ display: 'block', overflow: 'visible' }}
        >
            <desc>{description}</desc>
            <text
                x={12}
                y={(PLOT_TOP + PLOT_BOTTOM) / 2}
                transform={`rotate(-90 12 ${(PLOT_TOP + PLOT_BOTTOM) / 2})`}
                textAnchor="middle"
                fontSize={11}
                fill="var(--mui-palette-text-secondary)"
            >
                {axisLabel}
            </text>
            {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
                <g key={tick}>
                    <line x1={PLOT_LEFT} x2={right} y1={y(tick)} y2={y(tick)} stroke="var(--mui-palette-divider)" />
                    <text
                        x={PLOT_LEFT - 8}
                        y={y(tick) + 4}
                        textAnchor="end"
                        fontSize={11}
                        fill="var(--mui-palette-text-secondary)"
                    >
                        {tick.toFixed(2)}
                    </text>
                </g>
            ))}
            {columns.map(({ id, stats, meanTitle, dotTitle }, index) => {
                const x = PLOT_LEFT + slot * (index + 0.5);
                return (
                    <g key={id}>
                        {stats ? (
                            <>
                                {hasBox(stats) && (
                                    <g data-testid="distribution-box">
                                        <line
                                            x1={x}
                                            x2={x}
                                            y1={y(stats.lower)}
                                            y2={y(stats.upper)}
                                            stroke={color}
                                            strokeWidth={1.5}
                                        />
                                        {[stats.lower, stats.upper].map((value, i) => (
                                            <line
                                                key={i}
                                                x1={x - boxWidth * 0.3}
                                                x2={x + boxWidth * 0.3}
                                                y1={y(value)}
                                                y2={y(value)}
                                                stroke={color}
                                                strokeWidth={1.5}
                                            />
                                        ))}
                                        <rect
                                            x={x - boxWidth / 2}
                                            y={y(stats.q3)}
                                            width={boxWidth}
                                            height={Math.max(0, y(stats.q1) - y(stats.q3))}
                                            fill={color}
                                            fillOpacity={0.13}
                                            stroke={color}
                                            strokeWidth={1.5}
                                        />
                                        <line
                                            x1={x - boxWidth / 2}
                                            x2={x + boxWidth / 2}
                                            y1={y(stats.median)}
                                            y2={y(stats.median)}
                                            stroke={color}
                                            strokeWidth={3}
                                        />
                                    </g>
                                )}
                                {stats.points.map((point, i) => {
                                    const outlier = isOutlier(stats, point.value);
                                    return (
                                        <Tooltip key={point.caseId} title={dotTitle(point, outlier)} arrow>
                                            <circle
                                                data-testid="image-score"
                                                cx={x + dotOffset(i, stats.n, boxWidth)}
                                                cy={y(point.value)}
                                                r={3.5}
                                                fill={outlier ? 'var(--mui-palette-background-paper)' : color}
                                                fillOpacity={outlier ? 1 : 0.65}
                                                stroke={color}
                                                strokeWidth={outlier ? 1.5 : 0}
                                            />
                                        </Tooltip>
                                    );
                                })}
                                <Tooltip title={meanTitle} arrow>
                                    <path
                                        data-testid="distribution-mean"
                                        d={meanDiamondPath(x, y(stats.mean))}
                                        fill="var(--mui-palette-background-paper)"
                                        stroke={color}
                                        strokeWidth={2}
                                    />
                                </Tooltip>
                            </>
                        ) : (
                            <text
                                x={x}
                                y={150}
                                textAnchor="middle"
                                fontSize={11}
                                fill="var(--mui-palette-text-secondary)"
                            >
                                No scores
                            </text>
                        )}
                    </g>
                );
            })}
        </svg>
    );
}
