import Box from '@mui/material/Box';
import Chip, { ChipProps } from '@mui/material/Chip';
import Tooltip from '@mui/material/Tooltip';
import { forwardRef, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { getVisibleItemCount } from './OverflowItems.helpers';

const overflowChipSx = {
    height: 20,
    maxWidth: 160,
    flexShrink: 0,
    borderRadius: '6px',
    fontSize: '0.6875rem',
    color: 'text.secondary',
    borderColor: 'divider',
} as const;

const OverflowChip = forwardRef<HTMLDivElement, { label: string } & Omit<ChipProps, 'label'>>(function OverflowChip(
    { label, title, ...chipProps },
    ref
) {
    return (
        <Chip
            ref={ref}
            label={label}
            title={title}
            size="small"
            variant="outlined"
            {...chipProps}
            sx={overflowChipSx}
        />
    );
});

function OverflowItems<Item>({
    items,
    renderItem,
    getItemKey,
    getHiddenTitle,
    orientation = 'horizontal',
    gap = 0.5,
}: {
    items: Item[];
    renderItem: (item: Item) => ReactNode;
    getItemKey: (item: Item, index: number) => string;
    getHiddenTitle: (hiddenItems: Item[]) => string;
    orientation?: 'horizontal' | 'vertical';
    gap?: number;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    const [visibleCount, setVisibleCount] = useState(items.length);
    const isVertical = orientation === 'vertical';
    const itemsKey = items.map((item, index) => getItemKey(item, index)).join('\0');

    useLayoutEffect(() => {
        const container = containerRef.current;
        const measure = measureRef.current;
        if (!container || !measure) return;

        const updateVisibleCount = () => {
            measure.style.width = isVertical ? `${container.clientWidth}px` : 'max-content';
            const itemSizes = [...measure.querySelectorAll<HTMLElement>('[data-overflow-item]')].map((item) =>
                isVertical ? item.offsetHeight : item.offsetWidth
            );
            const overflowSizeByHiddenCount: number[] = [];
            for (const overflowChip of measure.querySelectorAll<HTMLElement>('[data-overflow-count]')) {
                overflowSizeByHiddenCount[Number(overflowChip.dataset.overflowCount)] = isVertical
                    ? overflowChip.offsetHeight
                    : overflowChip.offsetWidth;
            }
            const measuredGap = Number.parseFloat(getComputedStyle(measure)[isVertical ? 'rowGap' : 'columnGap']) || 0;
            const availableSize = isVertical ? container.clientHeight : container.clientWidth;
            const nextVisibleCount = getVisibleItemCount(
                itemSizes,
                availableSize,
                measuredGap,
                overflowSizeByHiddenCount
            );
            setVisibleCount((current) => (current === nextVisibleCount ? current : nextVisibleCount));
        };

        updateVisibleCount();
        const resizeObserver = new ResizeObserver(updateVisibleCount);
        resizeObserver.observe(container);

        return () => resizeObserver.disconnect();
    }, [isVertical, itemsKey]);

    const visibleItems = items.slice(0, visibleCount);
    const hiddenItems = items.slice(visibleCount);

    if (items.length === 0) return null;

    return (
        <Box
            ref={containerRef}
            sx={{
                position: 'relative',
                display: 'flex',
                flexDirection: isVertical ? 'column' : 'row',
                alignItems: 'flex-start',
                gap,
                minWidth: 0,
                minHeight: 0,
                width: '100%',
                height: isVertical ? '100%' : undefined,
                overflow: 'hidden',
            }}
        >
            <Box
                ref={measureRef}
                aria-hidden
                sx={{
                    position: 'absolute',
                    display: 'flex',
                    flexDirection: isVertical ? 'column' : 'row',
                    alignItems: 'stretch',
                    width: 'max-content',
                    gap,
                    visibility: 'hidden',
                    pointerEvents: 'none',
                }}
            >
                {items.map((item, index) => (
                    <Box key={getItemKey(item, index)} data-overflow-item sx={{ display: 'flex', flexShrink: 0 }}>
                        {renderItem(item)}
                    </Box>
                ))}
                {items.map((item, index) => (
                    <Box
                        key={`overflow-${getItemKey(item, index)}`}
                        data-overflow-count={index + 1}
                        sx={{ display: 'inline-flex', flexShrink: 0 }}
                    >
                        <OverflowChip label={`+${index + 1}`} />
                    </Box>
                ))}
            </Box>
            {visibleItems.map((item, index) => (
                <Box
                    key={getItemKey(item, index)}
                    sx={{
                        display: 'flex',
                        flexShrink: 0,
                        minWidth: 0,
                        maxWidth: '100%',
                        width: isVertical ? '100%' : undefined,
                    }}
                >
                    {renderItem(item)}
                </Box>
            ))}
            {hiddenItems.length > 0 && (
                <Tooltip title={getHiddenTitle(hiddenItems)} arrow placement="top">
                    <OverflowChip label={`+${hiddenItems.length}`} />
                </Tooltip>
            )}
        </Box>
    );
}

export default OverflowItems;
