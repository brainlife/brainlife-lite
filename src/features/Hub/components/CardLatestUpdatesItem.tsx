import { Accordion, AccordionDetails, AccordionSummary, Box, Link, Paper, Typography } from '@mui/material';
import StatusButtons from './CardLatestUpdatesButtons';
import { IRecentUpdate } from '../hooks/useRecentTaskUpdates';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { buildPipelineModalSearch } from '@/features/ProjectProcessingPipeline/hooks/usePipelineModalNavigation';

function CardLatestUpdatesItem({ update }: { update: IRecentUpdate }) {
    const [isExpanded, setIsExpanded] = useState(true);
    const navigate = useNavigate();

    const handleProjectClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigate(`/projects/${update.projectId}`);
    };

    const handleRuleClick = (projectId: string | undefined, ruleId: string | undefined) => {
        if (!projectId || !ruleId) return;
        navigate(`/projects/${projectId}/processing/pipeline${buildPipelineModalSearch(ruleId)}`);
    };

    if (update.children && update.children.length > 0) {
        return (
            <Accordion
                disableGutters
                elevation={0}
                sx={{ mb: 1 }}
                expanded={isExpanded}
                onChange={() => setIsExpanded(!isExpanded)}
            >
                <AccordionSummary
                    expandIcon={<ChevronDown size={18} />}
                    sx={{
                        minHeight: '48px',
                        px: 2,
                        bgcolor: 'grey.100',
                        borderRadius: '4px',
                        zIndex: 1,
                        ':hover': {
                            bgcolor: 'grey.200',
                        },
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography
                                variant="body2"
                                sx={{
                                    flex: 1,
                                    cursor: 'pointer',
                                    '&:hover': { textDecoration: 'underline' },
                                }}
                                onClick={() => handleRuleClick(update.projectId, update.ruleId)}
                            >
                                {update.name || 'Untitled'} ({update.children.length})
                            </Typography>
                            <Link
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontSize: '12px', cursor: 'pointer' }}
                                underline="hover"
                                onClick={handleProjectClick}
                            >
                                {update.projectName}
                            </Link>
                        </Box>
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ pl: 4, pr: 0, py: 1 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {/* Long part of the L shaped connector */}
                        <Box
                            sx={{
                                height: 'calc(100% - 37px)',
                                width: '2px',
                                position: 'absolute',
                                top: 0,
                                border: '1px solid transparent',
                                transform: isExpanded ? 'translateX(-400%) scaleY(1)' : 'translateX(-400%) scaleY(0)',
                                transition: '200ms ease-in-out',
                                borderLeftColor: 'var(--mui-palette-grey-300)',
                            }}
                        ></Box>
                        {update.children.map((child, idx) => (
                            <Box
                                key={idx}
                                sx={{
                                    display: 'flex',
                                    position: 'relative',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    px: 1.5,
                                    py: 0.5,
                                    border: '1px solid',
                                    borderColor: 'grey.200',
                                    bgcolor: 'white',
                                    borderRadius: '4px',
                                    minHeight: '45px',
                                    zIndex: 1,
                                    // the before element allows us to draw the L shaped connector without
                                    // using HTML elements
                                    ':before': {
                                        content: '""',
                                        width: '16px',
                                        borderBottom: '1px solid',
                                        borderColor: 'var(--mui-palette-grey-300)',
                                        transform: 'translate(-180%, 0%)',
                                        backgroundColor: 'red',
                                        position: 'absolute',
                                        zIndex: 0,
                                    },
                                }}
                            >
                                <Typography
                                    variant="body2"
                                    color="text.primary"
                                    sx={{
                                        cursor: 'pointer',
                                        wordBreak: 'break-word',
                                        '&:hover': { textDecoration: 'underline' },
                                    }}
                                    onClick={() => handleRuleClick(child.projectId, child.ruleId)}
                                >
                                    {child.name || 'Untitled'}
                                </Typography>
                                <StatusButtons
                                    statusCounts={child.updates}
                                    projectId={child.projectId}
                                    ruleName={child.name}
                                />
                            </Box>
                        ))}
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    }

    return (
        <Paper
            elevation={0}
            sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                p: 1.5,
                mb: 1,
                bgcolor: 'white',
                border: '1px solid',
                borderColor: 'grey.200',
                borderRadius: '4px',
            }}
        >
            <Box>
                <Typography
                    variant="body2"
                    color="text.primary"
                    sx={{
                        cursor: update.type === 'RULE' ? 'pointer' : 'default',
                        display: 'block',
                        '&:hover': { textDecoration: update.type === 'RULE' ? 'underline' : 'none' },
                    }}
                    onClick={() => handleRuleClick(update.projectId, update.ruleId)}
                >
                    {update.name || 'Untitled'}
                </Typography>
                <Link
                    component="button"
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'block',
                        textAlign: 'left',
                        border: 'none',
                        background: 'none',
                        padding: 0,
                    }}
                    underline="hover"
                    onClick={handleProjectClick}
                >
                    {update.projectName}
                </Link>
            </Box>
            <Box>
                <StatusButtons statusCounts={update.updates} projectId={update.projectId} ruleName={update.name} />
            </Box>
        </Paper>
    );
}

export default CardLatestUpdatesItem;
