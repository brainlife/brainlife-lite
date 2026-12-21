import { IProject } from '@/domains/project/Project.model';
import { Box, Paper } from '@mui/material';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { useLayoutEffect, useRef, useState } from 'react';
import ProjectListItem from './ProjectListItem';

export const PROJECT_ROW_HEIGHT = 120;
export const NARROW_PROJECT_ROW_HEIGHT = 170;
export const EXTRA_NARROW_PROJECT_ROW_HEIGHT = 230;

function ProjectsList({ projects }: { projects: IProject[] }) {
    const listRef = useRef<HTMLDivElement>(null);
    const [scrollMargin, setScrollMargin] = useState(0);
    const mdDown = useMediaQuery((theme) => theme.breakpoints.down('md'), { noSsr: true });
    const smDown = useMediaQuery((theme) => theme.breakpoints.down('sm'), { noSsr: true });
    let rowHeight = PROJECT_ROW_HEIGHT;
    if (smDown) rowHeight = EXTRA_NARROW_PROJECT_ROW_HEIGHT;
    else if (mdDown) rowHeight = NARROW_PROJECT_ROW_HEIGHT;

    useLayoutEffect(() => {
        const listElement = listRef.current;
        if (!listElement) return;

        const updateScrollMargin = () => {
            const nextScrollMargin = Math.round(listElement.getBoundingClientRect().top + window.scrollY);
            setScrollMargin((current) => (current === nextScrollMargin ? current : nextScrollMargin));
        };

        updateScrollMargin();
        const resizeObserver = new ResizeObserver(updateScrollMargin);
        resizeObserver.observe(document.body);
        window.addEventListener('resize', updateScrollMargin);

        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('resize', updateScrollMargin);
        };
    }, [projects]);

    const virtualizer = useWindowVirtualizer({
        count: projects.length,
        estimateSize: () => rowHeight,
        overscan: 8,
        scrollMargin,
        getItemKey: (index) => projects[index]?._id ?? index,
    });

    if (projects.length === 0) return null;

    return (
        <Paper elevation={0} sx={{ minWidth: 0, overflow: 'hidden' }}>
            <Box ref={listRef} sx={{ position: 'relative', width: '100%', overflowAnchor: 'none' }}>
                <Box sx={{ height: virtualizer.getTotalSize(), position: 'relative', width: '100%' }}>
                    {virtualizer.getVirtualItems().map((virtualRow) => {
                        const project = projects[virtualRow.index];
                        if (!project) return null;

                        return (
                            <Box
                                key={virtualRow.key}
                                sx={{
                                    boxSizing: 'border-box',
                                    borderBottom: virtualRow.index < projects.length - 1 ? '1px solid' : 'none',
                                    borderColor: 'divider',
                                }}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    height: rowHeight,
                                    transform: `translateY(${virtualRow.start - virtualizer.options.scrollMargin}px)`,
                                }}
                            >
                                <ProjectListItem {...project} height={rowHeight} />
                            </Box>
                        );
                    })}
                </Box>
            </Box>
        </Paper>
    );
}

export default ProjectsList;
